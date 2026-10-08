# Cross-Platform Module and Entity Surface Inventory — GitHub Source Snapshot

**AS_BUILT_CODE — static repository tree listing only.** Backend `main` pinned SHA `d5fc2468b3393ff35d67cb2724342eb49dd89943`; Frontend `main` pinned SHA `102d521acf3946f2dbaf614d010449b7e387b613`. The names below were observed in the GitHub tree under `src/Modules/<Module>/**/Entities/*.cs`. Some are enums/support types, **not automatically EF tables or implemented product features**. Class existence is not runtime verification. This is the source-level classification queue for the next full feature/contract audits.

## Module entrypoints

| Backend module | Files in module directory | API controller files under Host path | Entity-named source files | Workstream priority |
|---|---:|---:|---:|---|
| `Analytics` | 51 | 1 | 2 | Future dossier |
| `CatalogPricing` | 172 | 3 | 27 | Cross-module contract |
| `Communication` | 79 | 3 | 4 | Cross-module contract |
| `Compliance` | 181 | 7 | 11 | Future dossier |
| `CustomFields` | 450 | 10 | 17 | Cross-module contract |
| `Entitlements` | 999 | 34 | 67 | W2/W3 CRM extraction |
| `Finance` | 79 | 2 | 11 | Venue/finance dependency |
| `Hrms` | 167 | 7 | 7 | W4 |
| `Identity` | 777 | 8 | 41 | Cross-module contract |
| `Integrations` | 104 | 2 | 5 | Future dossier |
| `Marketplace` | 131 | 6 | 14 | Future dossier |
| `Media` | 84 | 3 | 4 | Future dossier |
| `OrganizationCore` | 144 | 6 | 6 | Cross-module contract |
| `PartyKernel` | 166 | 7 | 7 | W1 — current |
| `Plugins` | 116 | 6 | 8 | Future dossier |
| `Venue` | 287 | 14 | 30 | Separate active refactor |
| `WorkManagement` | 52 | 1 | 1 | Future dossier |

## File-name inventory by module

Each line below names a file/class candidate requiring verification of attributes, invariant and true persistence ownership. Do not convert this list into a commercial product feature inventory without code inspection.

### Analytics — 2 observed files

- `AnalyticsDailyMetric.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AnalyticsEvent.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### CatalogPricing — 27 observed files

- `CalculationType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CatalogItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CatalogItemStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomerAgreementRate.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DiscountCalculationType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DiscountRule.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Offering.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OfferingStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceBook.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceBookStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceBookVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceBookVersionStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceEntry.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceQuote.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceQuoteLine.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceQuoteLineType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceQuoteOverride.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceQuoteStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceSnapshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceSnapshotLine.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PriceSnapshotStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PricingRule.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PricingUnit.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ResourceRentalOffering.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StackingPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TaxCategory.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TaxCategoryStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Communication — 4 observed files

- `ChannelConfiguration.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DeliveryAttempt.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MessageTemplateVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SentSmsLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Compliance — 11 observed files

- `ComplianceReport.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ConsentPurpose.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ConsentRecord.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ConsentSnapshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DataInventoryItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DataSubjectRequest.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DsrModuleExecution.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DsrStatusHistory.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RegulationProfile.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RetentionExecution.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RetentionPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### CustomFields — 17 observed files

- `CustomField.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomFieldEncryptionAuditLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomFieldMigrationSession.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomFieldTenantEncryptionKey.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomFieldValue.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EntityFieldValue.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EntityFieldValueOption.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ExtensibleEntityType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldDefinition.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldGroup.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldOption.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldValueSnapshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FieldVisibilityRule.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OptionSet.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OptionSetItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OptionSetVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Entitlements — 67 observed files

- `AnalyticsReportPreference.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AnalyticsSnapshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BillingCycle.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CommissionChargeAttempt.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CommissionEnums.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CommissionInvoice.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CommissionLedgerEntry.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ConnectPlatformSettings.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DunningNotification.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Edition.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EditionCategory.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EditionFeature.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EditionPrice.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EditionPromotion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EditionVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ExpiryBehavior.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Feature.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FeatureValueType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `GatewayPriceMapping.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Invoice.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `InvoiceLineItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `InvoiceStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `LeadActivity.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `LeadCommunicationLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OnboardingAnswerOption.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OnboardingAnswerOptionCondition.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OnboardingQuestion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OperationalAlert.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OverflowPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OverrideCostAdjustment.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentGatewayType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentTransaction.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymobEventLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PendingSignupSession.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PlanBillingCycle.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PlanStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PlatformCommission.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PlatformLead.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PromotionRedemption.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `QuotaCounter.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RecommendationRule.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RecurringBillingAttempt.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RolloutEnums.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupContentSettings.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupCustomerLogo.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupSessionAnswer.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupTrustMark.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupWelcomeContent.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StripeConnectEnums.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StripeEventLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SubscriptionStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SubscriptionType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantFeatureDefinition.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantFeatureOverride.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPaymentGateway.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPlan.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPlanFeature.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPlanPrice.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPlanPromotion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPlanVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantStripeAccount.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantSubscription.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TransactionStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TrialNotification.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TrialSnapshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `UserSubscription.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `UserSubscriptionStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Finance — 11 observed files

- `CustomerInvoice.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomerInvoiceAdjustment.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CustomerInvoiceLine.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `InvoiceLineType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `InvoiceStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentAllocation.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentMethod.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentReceipt.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentRefund.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PaymentStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RecordedPayment.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Hrms — 7 observed files

- `Certification.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `EmploymentRecord.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Qualification.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StaffAssignment.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StaffAvailability.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StaffCompetency.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `StaffMember.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Identity — 41 observed files

- `Admin.Authentication.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Admin.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AdminPasskey.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AdminRole.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AdminUserGroup.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AdminWorkspacePin.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DashboardPreset.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DeviceRegistration.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ExternalLogin.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `IdentityProvider.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `LoginTheme.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `LoginThemePurchase.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MenuItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MenuOverrideScope.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OAuthApplication.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OperationalScopeGrant.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OtpCode.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Permission.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `QrLoginSession.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RefreshToken.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Role.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RoleMenuItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `RolePermission.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ScopeGrant.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SettingsAuditLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SignupSession.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SystemSettings.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Tenant.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantDomain.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantMembership.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantMenuOverride.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantPermission.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantSettings.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `TenantThemeFavorite.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ThemeApplyLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `User.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `UserGroup.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `UserGroupRestriction.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `UserGroupRole.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `WebAuthnChallenge.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Workspace.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Integrations — 5 observed files

- `ApiKey.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ApiKeyDailyStats.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ApiKeyScopeChangeLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ApiKeyUsageLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Integration.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Marketplace — 14 observed files

- `AppCategory.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppCategoryMapping.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppInstallCount.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppListing.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppPricing.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppPurchase.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppReview.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppReviewReply.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppReviewTask.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppScreenshot.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AppSubmission.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DeveloperPayout.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `DeveloperProfile.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MarketplaceCommissionSettings.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Media — 4 observed files

- `MediaAccessGrant.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MediaFile.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MediaFolder.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Medias.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### OrganizationCore — 6 observed files

- `Branch.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BusinessUnit.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Department.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `LegalEntity.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Site.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Team.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### PartyKernel — 7 observed files

- `ContactPoint.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MergeCandidate.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Party.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PartyOrganization.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PartyPerson.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PartyRelationship.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PartyRole.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Plugins — 8 observed files

- `PluginApiKey.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginDataStore.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginDefinition.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginExecutionLog.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginInstallation.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginPermissionGrant.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginVersion.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PluginWebhookSubscription.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### Venue — 30 observed files

- `AvailabilityCalendar.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AvailabilityCalendarStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AvailabilityException.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AvailabilityExceptionMode.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AvailabilityExceptionSource.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `AvailabilityWindow.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Blackout.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingHold.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingHoldStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingIdempotencyRecord.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingRequest.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingSlotPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `BookingStatusHistory.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CapacityLedgerEntry.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CapacityLedgerEntryReason.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `CapacityPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Facility.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FacilityResourceProfile.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `FacilityResourceUsageType.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `MaintenanceBlock.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OperatingDays.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `OperatingPolicy.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `PublicationStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `Reservation.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ReservationLifecycle.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ReservationStatus.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ResourceAllocationMode.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `ResourceCapacityBucket.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `SchedulableResource.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.
- `VenueProfile.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

### WorkManagement — 1 observed files

- `WorkItem.cs` — `AS_BUILT_CODE: file exists`; behavior/state unverified here.

## Frontend module-path inventory

| `src/modules` directory | Observed file count | Scope note |
|---|---:|---|
| `admin` | 746 | Source existence; not proof of finished user journeys |
| `analytics` | 118 | Source existence; not proof of finished user journeys |
| `billing` | 476 | Source existence; not proof of finished user journeys |
| `custom-fields` | 397 | Source existence; not proof of finished user journeys |
| `hrms` | 94 | Source existence; not proof of finished user journeys |
| `marketplace` | 95 | Source existence; not proof of finished user journeys |
| `media` | 7 | Source existence; not proof of finished user journeys |
| `party-kernel` | 88 | Source existence; not proof of finished user journeys |
| `plugins` | 86 | Source existence; not proof of finished user journeys |
| `shared` | 1056 | Source existence; not proof of finished user journeys |
| `venue` | 280 | Source existence; not proof of finished user journeys |
| `work-management` | 17 | Source existence; not proof of finished user journeys |

## Coverage warnings

1. Backend Domain Entities/ includes enum definitions and support types. None should be described as persisted aggregate unless EF mapping and domain handlers are inspected.
2. Controllers include reachable source routes only; actual feature gates, auth, versioning, DI and middleware must be inspected before declaring endpoints usable.
3. Frontend modules under `src/modules` do not necessarily correspond 1:1 to backend modules, and some backend module UX lives in `admin`, `billing`, `shared` or another frontend feature area.
4. Separate Academy, Sports Core, Football Intelligence, Documents and Workflow were **not** observed as backend modules in this main snapshot; a target product reference is not a deployed module claim.
5. Existing `QA/Refactor-Venue` work can diverge from `main`; do not overwrite ongoing work from this index.
