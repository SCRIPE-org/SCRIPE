# Module HRMS

Human Resource Management System régissant les profils du personnel, l'emploi, les qualifications, les certifications, la disponibilité et les affectations.

Le module HRMS est la source de vérité pour les ressources en personnel de la plateforme. Il gère les profils des membres du personnel, les contrats de travail, les qualifications, les certifications professionnelles, les disponibilités et les affectations.

> [!NOTE]
> **Principe de Conception**
> 
> Les enregistrements HRMS pointent vers les acteurs Identity via des références d'ID stables, et non via des clés étrangères de base de données.

## Qu'est-ce que le HRMS ?

C'est le cœur administratif pour les managers, les entraîneurs et le personnel.

### UserCheck Profils du Personnel

Détails personnels et professionnels, y compris les contacts d'urgence et le statut d'emploi.

### ShieldAlert Qualifications & Certifications

Certificats bilingues, dates de vérification et validation de conformité pour les sessions de coaching.

## Modèle de Données

Régit des entités telles que StaffMember, EmploymentRecord, Qualification, Certification, StaffAvailability et StaffAssignment.

## Autorisations

L'accès est contrôlé via les autorisations : hrms.staff.view, hrms.staff.create, hrms.staff.update et hrms.staff.delete.

---

## See Also

- [Module Party Kernel](../../technical-docs/09-modules/party-kernel)
- [Module Organization Core](../../technical-docs/09-modules/organization-core)

