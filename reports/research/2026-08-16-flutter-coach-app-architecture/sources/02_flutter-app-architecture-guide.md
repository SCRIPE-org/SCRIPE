# Guide to app architecture (Flutter)
- URL: https://docs.flutter.dev/app-architecture/guide
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter team documentation; this is the page that defines the recommended architecture
- Recency: unknown (no visible publish date; live as of 2026-08-16)
- Bias: Flutter team; incentivized to recommend patterns implementable with SDK primitives (ChangeNotifier, Listenable) rather than third-party packages.

## Verbatim quotes

Page subtitle:
> "The recommended way to architect a Flutter app."

On MVVM:
> "If you've encountered the [Model-View-ViewModel architectural pattern](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93viewmodel) (MVVM), this will be familiar. MVVM is an architectural pattern that separates a feature of an application into three parts: the `Model`, the `ViewModel` and the `View`. Views and view models make up the UI layer of an application. Repositories and services represent the data of an application, or the model layer of MVVM."

On layers:
> "Separation-of-concerns is the most important principle to follow when designing your Flutter app. Your Flutter application should split into two broad layers, the UI layer and the Data layer."

> "An application's UI layer is responsible for interacting with the user. It displays an application's data to the user and receives user input, such as tap events and form inputs."

> "The data layer of an app handles your business data and logic. Two pieces of architecture make up the data layer: services and repositories."

On per-feature structure:
> "Every feature in an application will contain one view to describe the UI and one view model to handle logic, one or more repositories as the sources of truth for your application data, and zero or more services that interact with external APIs, like client servers and platform plugins."

On the View:
> "In Flutter, views are the widget classes of your application. Views are the primary method of rendering UI, and shouldn't contain any business logic. They should be passed all data they need to render from the view model."

> "The only logic a view should contain is:
> - Simple if-statements to show and hide widgets based on a flag or nullable field in the view model
> - Animation logic
> - Layout logic based on device information, like screen size or orientation.
> - Simple routing logic"

> "All logic related to data should be handled in the view model."

On the ViewModel:
> "A view model exposes the application data necessary to render a view. In the architecture design described on this page, most of the logic in your Flutter application lives in view models."

> "A view model's main responsibilities include:
> - Retrieving application data from repositories and transforming it into a format suitable for presentation in the view. For example, it might filter, sort, or aggregate data.
> - Maintaining the current state needed in the view, so that the view can rebuild without losing data. For example, it might contain boolean flags to conditionally render widgets in the view, or a field that tracks which section of a carousel is active on screen.
> - Exposes callbacks (called **commands**) to the view that can be attached to an event handler, like a button press or form submission."

On the Repository:
> "Repository classes are the source of truth for your model data. They're responsible for polling data from services, and transforming that raw data into **domain models**. Domain models represent the data that the application needs, formatted in a way that your view model classes can consume. There should be a repository class for each different type of data handled in your app."

> "Repositories handle the business logic associated with services, such as:
> - Caching
> - Error handling
> - Retry logic
> - Refreshing data
> - Polling services for new data
> - Refreshing data based on user actions"

> "Repositories should never be aware of each other. If your application has business logic that needs data from two repositories, you should combine the data in the view model or in the domain layer, especially if your repository-to-view-model relationship is complex."

On Services:
> "Services are in the lowest layer of your application. They wrap API endpoints and expose asynchronous response objects, such as `Future` and `Stream` objects. They're only used to isolate data-loading, and they hold no state. Your app should have one service class per data source."

On the status of the recommendations:
> "However, they're guidelines, not steadfast rules, and you should adapt them to your unique requirements."

## What this supports / refutes
- STRONGLY SUPPORTS H3: the official recommended architecture is explicitly MVVM (View + ViewModel in the UI layer; Repository + Service as the model layer), with repository pattern and services named as first-class components.
- SUPPORTS H3 (package-agnosticism, indirectly): this page defines the entire architecture without naming a single state-management package. Two targeted fetches for the strings "state management package", "ChangeNotifier", and "personal preference" on this page returned nothing — the architecture is specified purely in terms of roles (View/ViewModel/Repository/Service), not packages.
- SUPPORTS H1 in part: "repository pattern" + per-feature (one view + one view model + repositories) structure is officially endorsed, which is the same skeleton as feature-first folders + repository pattern.
- CAVEAT recorded honestly: the page subtitle is "The recommended way to architect a Flutter app." but the page does NOT contain a single declarative sentence of the form "The recommended way to architect a Flutter app is MVVM". The MVVM endorsement is carried by the subtitle + body + the recommendations table (see 03), not by one quotable sentence.
