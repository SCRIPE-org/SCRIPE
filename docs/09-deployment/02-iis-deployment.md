# IIS Deployment

> **Source**: `web.config`, `next.config.ts`, IIS configuration
> **Depth**: Backend on IIS, frontend Node.js behind iisnode.

---

## Backend Deployment (IIS)

### Prerequisites
1. .NET 8.0 Runtime installed
2. IIS with ASP.NET Core Hosting Bundle
3. SQL Server accessible

### Steps

1. **Publish the backend**:
```bash
dotnet publish src/Host/API/API.csproj -c Release -o ./publish
```

2. **Create IIS Site**:
   - Physical path: `C:\inetpub\nexora\api\`
   - Copy published files to this directory
   - Set application pool to "No Managed Code"

3. **web.config** (auto-generated):
```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <handlers>
      <add name="aspNetCore" path="*" verb="*" 
           modules="AspNetCoreModuleV2" resourceType="Unspecified" />
    </handlers>
    <aspNetCore processPath="dotnet" arguments=".\API.dll"
                stdoutLogEnabled="true" stdoutLogFile=".\logs\stdout"
                hostingModel="InProcess" />
  </system.webServer>
</configuration>
```

4. **Environment variables**: Set via IIS Application Pool environment or Windows environment variables.

---

## Frontend Deployment (IIS + iisnode)

The Next.js frontend runs as a Node.js server behind IIS with iisnode:

### Prerequisites
1. Node.js 18+ installed
2. iisnode module for IIS
3. URL Rewrite module for IIS

### Steps

1. **Build the frontend**:
```bash
npm run build
```

2. **web.config for Node.js**:
```xml
<configuration>
  <system.webServer>
    <handlers>
      <add name="iisnode" path="server.js" verb="*" modules="iisnode" />
    </handlers>
    <rewrite>
      <rules>
        <rule name="NextJS">
          <match url="/*" />
          <action type="Rewrite" url="server.js" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

3. **server.js** (custom Node.js entry point):
```javascript
const { createServer } = require('http');
const next = require('next');
const app = next({ dev: false });
const handle = app.getRequestHandler();
app.prepare().then(() => {
  createServer(handle).listen(process.env.PORT || 3000);
});
```

---

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| 502.5 | .NET Runtime missing | Install ASP.NET Core Hosting Bundle |
| Dynamic routes 404 | Static export mode | Use Node.js server mode (not `output: 'export'`) |
| WebSocket failures | IIS WebSocket not enabled | Enable WebSocket Protocol in IIS features |
