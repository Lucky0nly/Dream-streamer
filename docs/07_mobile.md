# 07. Mobile App Architecture (Flutter)

## 1. Technology Stack
*   **Framework**: Flutter (Dart)
*   **State Management**: BLoC (Business Logic Component) or Cubit.
*   **Navigation**: GoRouter.
*   **Dependency Injection**: GetIt + Injectable.
*   **Networking**: Dio + Retrofit.
*   **Local Storage**: Hive (for offline drafts/cache).

## 2. Architecture Pattern
**Clean Architecture** split into layers:
1.  **Presentation**: Widgets, Pages, Cubits.
2.  **Domain**: Entities, Usecases, Repository Interfaces.
3.  **Data**: API/DB implementations, DTOs.

## 3. Screen Flow & Widget Tree

### 3.1 Screens
*   `LoginScreen` / `RegisterScreen`
*   `MainScaffold` (Bottom Navigation: Home, Feed, Create, MindMap, Profile)
*   `DreamDetailScreen`
*   `VideoFullScreen`

### 3.2 Widget Extensions
*   To match the "Neon/Cyberpunk" aesthetic:
    *   `GlassContainer` (BackdropFilter).
    *   `NeonButton` (BoxShadow glow).
    *   `GradientText`.

## 4. Feature Specifications

### 4.1 Create Dream (Offline First)
*   Users can type/record offline.
*   Save to Hive box `drafts`.
*   Sync when online (Background Service).
*   Audio: Use `flutter_sound_recorder`.

### 4.2 Video Playback
*   Use `video_player` with `chewie` for controls.
*   Auto-looping behavior.
*   Cache video files using `flutter_cache_manager` to save bandwidth.

### 4.3 Mind Map Mobile
*   Use `interactive_viewer` for pan/zoom.
*   Custom Painter to draw nodes and edges.
*   Performance optimization: Only draw nodes in viewport.

## 5. State Management (Cubit Example)

```dart
// dream_cubit.dart
class DreamCubit extends Cubit<DreamState> {
  final GetDreamsUseCase _getDreams;

  DreamCubit(this._getDreams) : super(DreamInitial());

  Future<void> fetchDreams() async {
    emit(DreamLoading());
    final result = await _getDreams();
    result.fold(
      (error) => emit(DreamError(error.message)),
      (dreams) => emit(DreamLoaded(dreams)),
    );
  }
}
```

## 6. CI/CD for Mobile
*   **Fastlane** for storing keys and deploying to TestFlight/Play Store.
*   **Flavor** support: `dev`, `prod`.
