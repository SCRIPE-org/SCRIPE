/**
 * SLN File Modifier
 *
 * Programmatically adds new projects and solution folders to the
 * Visual Studio .sln file, matching the existing GUID and nesting patterns.
 */

import { readFile } from "../../utils/file-ops.js";
import { writeFileSync } from "fs";
import {
      solutionFolderGuid,
      domainProjectGuid,
      applicationProjectGuid,
      infrastructureProjectGuid,
      SLN_GUIDS,
} from "../../utils/guid.js";

export interface SlnProject {
      name: string;
      relativePath: string;
      guid: string;
      typeGuid: string;
}

/**
 * Add a new module (3 projects + solution folder) to the .sln file.
 */
export function addModuleToSln(slnPath: string, moduleName: string): void {
      let content = readFile(slnPath);

      const folderGuid = solutionFolderGuid(moduleName);
      const domainGuid = domainProjectGuid(moduleName);
      const appGuid = applicationProjectGuid(moduleName);
      const infraGuid = infrastructureProjectGuid(moduleName);

      // Check if already added
      if (content.includes(`"${moduleName}"`)) {
            return; // Already in .sln
      }

      // 1. Add solution folder for the module (under Modules folder)
      const solutionFolderEntry = `Project("{${SLN_GUIDS.solutionFolder}}") = "${moduleName}", "${moduleName}", "{${folderGuid}}"\r\nEndProject\r\n`;

      // 2. Add the 3 project entries
      const domainEntry = `Project("{${SLN_GUIDS.csharpProject}}") = "${moduleName}.Domain", "src\\Modules\\${moduleName}\\${moduleName}.Domain\\${moduleName}.Domain.csproj", "{${domainGuid}}"\r\nEndProject\r\n`;
      const appEntry = `Project("{${SLN_GUIDS.csharpProject}}") = "${moduleName}.Application", "src\\Modules\\${moduleName}\\${moduleName}.Application\\${moduleName}.Application.csproj", "{${appGuid}}"\r\nEndProject\r\n`;
      const infraEntry = `Project("{${SLN_GUIDS.csharpProject}}") = "${moduleName}.Infrastructure", "src\\Modules\\${moduleName}\\${moduleName}.Infrastructure\\${moduleName}.Infrastructure.csproj", "{${infraGuid}}"\r\nEndProject\r\n`;

      // Insert project entries before "Global" section
      const globalIdx = content.indexOf("Global\r\n");
      if (globalIdx === -1) {
            throw new Error("Could not find 'Global' section in .sln file");
      }

      const projectBlock =
            `\r\n# ${moduleName} Module\r\n` +
            solutionFolderEntry +
            domainEntry +
            appEntry +
            infraEntry;

      content =
            content.slice(0, globalIdx) +
            projectBlock +
            "\r\n" +
            content.slice(globalIdx);

      // 3. Add build configurations for all 3 projects
      const configEntries = [domainGuid, appGuid, infraGuid]
            .map(
                  (guid) =>
                        `\t\t{${guid}}.Debug|Any CPU.ActiveCfg = Debug|Any CPU\r\n` +
                        `\t\t{${guid}}.Debug|Any CPU.Build.0 = Debug|Any CPU\r\n` +
                        `\t\t{${guid}}.Release|Any CPU.ActiveCfg = Release|Any CPU\r\n` +
                        `\t\t{${guid}}.Release|Any CPU.Build.0 = Release|Any CPU`
            )
            .join("\r\n");

      // Insert before EndGlobalSection in ProjectConfigurationPlatforms
      const configEndMarker = "\tEndGlobalSection\r\n\tGlobalSection(SolutionProperties)";
      const configIdx = content.indexOf(configEndMarker);
      if (configIdx !== -1) {
            content =
                  content.slice(0, configIdx) +
                  configEntries +
                  "\r\n" +
                  content.slice(configIdx);
      }

      // 4. Add nesting: solution folder under Modules, projects under solution folder
      const nestingEntries =
            `\t\t{${folderGuid}} = {${SLN_GUIDS.modulesSolutionFolder}}\r\n` +
            `\t\t{${domainGuid}} = {${folderGuid}}\r\n` +
            `\t\t{${appGuid}} = {${folderGuid}}\r\n` +
            `\t\t{${infraGuid}} = {${folderGuid}}`;

      // Insert into NestedProjects section (NOT ExtensibilityGlobals)
      const nestedProjectsMarker = "GlobalSection(NestedProjects) = preSolution";
      const nestedIdx = content.indexOf(nestedProjectsMarker);
      if (nestedIdx !== -1) {
            // Find the EndGlobalSection that closes NestedProjects
            const nestedEndIdx = content.indexOf("\tEndGlobalSection", nestedIdx);
            if (nestedEndIdx !== -1) {
                  content =
                        content.slice(0, nestedEndIdx) +
                        nestingEntries +
                        "\r\n" +
                        content.slice(nestedEndIdx);
            }
      }

      writeFileSync(slnPath, content, "utf-8");
}
