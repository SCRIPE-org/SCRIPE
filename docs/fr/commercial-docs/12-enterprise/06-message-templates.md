# Modèles de Messages Dynamiques

Moteur de modèles dynamiques complet (Turing-complete) alimenté par Scriban pour les e-mails localisés, les SMS, les notifications et la génération de documents PDF.

Les communications clients doivent être dynamiques, profondément personnalisées et instantanément déployables. SCRIPE découple le balisage de communication de la logique d'application sous-jacente à l'aide d'un moteur de modèles sandboxé hautement sécurisé.

## Modélisation Complète (Turing-Complete)

Pourquoi recompiler le code pour modifier l'objet d'un e-mail ? SCRIPE utilise Scriban—un langage de modélisation ultra-rapide compatible avec Liquid. Il évalue en toute sécurité la logique if/else, les manipulations de chaînes de caractères et les boucles de données directement dans le contenu, s'exécutant en moins d'une milliseconde.

<!-- Scriban Template Syntax -->
```html
<!-- Welcome Email Template -->
<h1>Welcome {{ user.display_name }}!</h1>
<p>Your account has been activated for <strong>{{ tenant.name }}</strong>.</p>

{{ if user.role == "admin" }}
  <p>As an administrator, you have full access to the dashboard.</p>
{{ else }}
  <p>Your role: {{ user.role | string.capitalize }}</p>
{{ end }}

<p>Login at: <a href="{{ login_url }}">{{ login_url }}</a></p>
```

## Modèles Système Préconfigurés

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Rendu Contextuel Intelligent

Chaque modèle comprend nativement le contexte de l'utilisateur. Envoyez exactement la même charge utile transactionnelle, et le moteur évalue la langue préférée du destinataire, générant instantanément des communications en arabe RTL ou en anglais LTR magnifiquement formatées.

<!-- Bilingual Template Entity -->
```csharp
public class MessageTemplate : AuditableEntity
{
    public string Key { get; set; }          // "welcome-email"
    public string SubjectEn { get; set; }    // "Welcome to {tenant}"
    public string SubjectAr { get; set; }    // "مرحبا بك في {tenant}"
    public string BodyEn { get; set; }       // English Scriban template
    public string BodyAr { get; set; }       // Arabic Scriban template
    public string Category { get; set; }     // "Authentication"
    public bool IsActive { get; set; }       // Enable/disable
}
```

## Environnement Sandbox en Direct

Les développeurs et les Product Owners peuvent itérer instantanément sur la conception des modèles via l'interface d'aperçu en direct intégrée. Injectez des charges utiles JSON factices (mocks) pour tester des boucles logiques complexes et la gestion des erreurs sans jamais déployer de code.

### globe Injection de Charge Utile en Temps Réel

Visualisez les rendus exacts en alimentant la sandbox avec des objets de données dynamiques.

### zap Liaison de Modèle Sécurisée (Model Binding)

Seuls les ViewModels explicitement autorisés peuvent être consultés par le modèle, garantissant ainsi la sécurité des données.

## Centre de Modèles Centralisé

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Mondialisation (i18n) d'Entreprise Globale](../../commercial-docs/12-enterprise)
- [Infrastructure d'E-mail Résiliente](../../commercial-docs/16-integration)

