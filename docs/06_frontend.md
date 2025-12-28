# 06. Frontend Web Architecture (React)

## 1. Technoogy Stack
*   **Framework**: React (Vite)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **State Management**: 
    *   **Server State**: TanStack Query (React Query) - for API caching.
    *   **Global State**: React Context + Reducer - for Auth and Theme.
*   **Routing**: React Router v6
*   **Visualization**: `react-force-graph-2d` for Mind Map.

## 2. Component Hierarchy

### 2.1 Atomic Design
*   **Atoms**: `Button`, `Input`, `Avatar`, `Tag`, `Loader`.
*   **Molecules**: `DreamCard` (image + title + mood), `SearchBar`, `UserBadge`.
*   **Organisms**: `DreamGrid`, `VideoPlayerWithControls`, `MindMapCanvas`, `CreateDreamForm`.
*   **Templates**: `MainLayout` (Navbar + Sidebar + Content), `AuthLayout`.
*   **Pages**: `Home`, `Feed`, `DreamDetails`, `Profile`.

## 3. Page Flow

### 3.1 Auth
*   `/login`: Login form -> `POST /auth/login`.
*   `/register`: Sign up -> `POST /auth/register`.

### 3.2 Core
*   `/` (Home): Dashboard, recent dreams list.
*   `/feed`: Infinite scroll public dreams.
*   `/create`:
    *   Text Area for description.
    *   Audio Recorder component.
    *   "Generate" button -> `POST /dreams` -> Polling `GET /jobs/{id}`.
*   `/dreams/:id`:
    *   Video Player (looping).
    *   Dream details (text, mood).
    *   Share button.
*   `/mindmap`:
    *   Full screen graph visualization.
    *   Click node -> Open Sidebar with Dream preview.

## 4. State Management Strategy

### 4.1 React Query (Server State)
We avoid Redux for API data.
```typescript
// useDreams.ts
export const useDreams = () => {
  return useQuery({
    queryKey: ['dreams'],
    queryFn: api.getDreams
  });
};
```

### 4.2 Context (Client State)
```typescript
// AuthContext.tsx
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
```

## 5. API Integration Layer
Centralized `api.ts` with Axios interceptors.
*   **Request Interceptor**: Attach `Bearer <token>`.
*   **Response Interceptor**: Handle 401 -> Try Refresh Token -> Logout if fails.

## 6. Directory Structure (Summary)
See `02_folder_structure.md` for the file tree. Key addition is `src/hooks/queries` for all TanStack query hooks.
