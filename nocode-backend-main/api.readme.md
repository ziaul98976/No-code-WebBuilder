## API Routes Readme

### `GET /api/projects`

Fetches all projects for the authenticated user.

- **Response**:
  - `200 OK`: Successfully fetched projects. Returns an array of project objects.
  - `401 Unauthorized`: Invalid user, please login.
  - `500 Internal Server Error`: Error fetching projects.
  - **Example Response**:

  ```json
  {
    "status": 200,
    "message": "Projects fetched successfully",
    "data": {
      "projects": [
        {
          "id": "project-id-1",
          "name": "Project 1",
          "owner": "user-id-1",
          "createdAt": "2024-01-01T00:00:00.000Z",
          "updatedAt": "2024-01-01T00:00:00.000Z"
        },
        {
          "id": "project-id-2",
          "name": "Project 2",
          "owner": "user-id-1",
          "createdAt": "2024-01-02T00:00:00.000Z",
          "updatedAt": "2024-01-02T00:00:00.000Z"
        }
      ]
    }
  }
  ```

### `POST /api/projects/create`

Creates a new project for the authenticated user.

- **Request Body**:
  - `name` (string, required): The name of the project.

- **Response**:
  - `201 Created`: Project created successfully. Returns the created project object.
  - `409 Conflict`: You already have a project with this name. Please choose a different name.
  - `500 Internal Server Error`: Error creating project.
  - **Example Response**:

    ```json
    {
      "status": 201,
      "message": "Project created successfully",
      "data": {
        "project": {
          "id": "new-project-id",
          "name": "New Project",
          "owner": "user-id-1",
          "createdAt": "2024-01-03T00:00:00.000Z",
          "updatedAt": "2024-01-03T00:00:00.000Z"
        }
      }
    }
    ```

### `GET /api/projects/:projectId`
Fetches a specific project by its ID.
- **Response**:
  - `200 OK`: Successfully fetched the project. Returns the project object.
  - `404 Not Found`: Project not found or you don't have permission to access it.
  - `500 Internal Server Error`: Error fetching the project.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Project fetched successfully",
      "data": {
        "project": {
          "id": "project-id-1",
          "name": "Project 1",
          "owner": "user-id-1",
          "createdAt": "2024-01-01T00:00:00.000Z",
          "updatedAt": "2024-01-01T00:00:00.000Z"
        }
      }
    }
    ```

### `PATCH /api/projects/:projectId`
Updates a specific project by its ID.
- **Request Body**:
  - `name` (string, optional): The new name of the project.
- **Response**:
  - `200 OK`: Project updated successfully. Returns the updated project object.
  - `404 Not Found`: Project not found or you don't have permission to update it.
  - `409 Conflict`: You already have a project with this name. Please choose a different name.
  - `500 Internal Server Error`: Error updating the project.
  - **Example Response**: 

    ```json
    {
      "status": 200,
      "message": "Project updated successfully",
      "data": {
        "project": {
          "id": "project-id-1",
          "name": "Updated Project Name",
          "owner": "user-id-1",
          "createdAt": "2024-01-01T00:00:00.000Z",
          "updatedAt": "2024-01-04T00:00:00.000Z"
        }
      }
    }
    ```

### `DELETE /api/projects/:projectId`
Deletes a specific project by its ID.
- **Response**:
  - `200 OK`: Project deleted successfully.
  - `404 Not Found`: Project not found or you don't have permission to delete it.
  - `500 Internal Server Error`: Error deleting the project.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Project deleted successfully"
    }
    ```

---

## Site Routes

### `POST /api/projects/:projectId/site/create`

Creates a new site within a project.

- **Path Parameters**:
  - `projectId` (string, required): The ID of the project where the site will be created.

- **Request Body**:
  - `name` (string, required): The name of the site (minimum 3 characters).

- **Response**:
  - `201 Created`: Site created successfully. Returns the created site object with auto-generated subdomain.
  - `400 Bad Request`: Validation error or at least one field is required.
  - `401 Unauthorized`: User is not authenticated.
  - `404 Not Found`: Project not found.
  - `500 Internal Server Error`: Error creating site.
  - **Example Response**:

    ```json
    {
      "status": 201,
      "message": "Site created successfully",
      "data": {
        "id": "site-id-1",
        "name": "My Site",
        "subdomain": "my-site-abc123",
        "isPublished": false,
        "projectId": "project-id-1",
        "createdAt": "2024-01-10T00:00:00.000Z",
        "updatedAt": "2024-01-10T00:00:00.000Z"
      }
    }
    ```

### `GET /api/projects/:projectId/site`

Fetches all sites within a project.

- **Path Parameters**:
  - `projectId` (string, required): The ID of the project.

- **Response**:
  - `200 OK`: Successfully fetched sites. Returns an array of site objects.
  - `401 Unauthorized`: User is not authenticated.
  - `500 Internal Server Error`: Error fetching sites.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Sites fetched successfully",
      "data": {
        "sites": [
          {
            "id": "site-id-1",
            "name": "My Site",
            "subdomain": "my-site-abc123",
            "isPublished": false,
            "projectId": "project-id-1",
            "createdAt": "2024-01-10T00:00:00.000Z",
            "updatedAt": "2024-01-10T00:00:00.000Z"
          }
        ]
      }
    }
    ```

### `GET /api/projects/:projectId/site/:siteId`

Fetches a specific site by its ID.

- **Path Parameters**:
  - `projectId` (string, required): The ID of the project.
  - `siteId` (string, required): The ID of the site.

- **Response**:
  - `200 OK`: Successfully fetched the site. Returns the site object.
  - `401 Unauthorized`: User is not authenticated.
  - `404 Not Found`: Site not found or you don't have permission to access it.
  - `500 Internal Server Error`: Error fetching site.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Site fetched successfully",
      "data": {
        "site": {
          "id": "site-id-1",
          "name": "My Site",
          "subdomain": "my-site-abc123",
          "isPublished": false,
          "projectId": "project-id-1",
          "createdAt": "2024-01-10T00:00:00.000Z",
          "updatedAt": "2024-01-10T00:00:00.000Z"
        }
      }
    }
    ```

### `PATCH /api/projects/:projectId/site/:siteId`

Updates a specific site by its ID.

- **Path Parameters**:
  - `projectId` (string, required): The ID of the project.
  - `siteId` (string, required): The ID of the site.

- **Request Body**:
  - `name` (string, optional): The new name of the site.
  - `subdomain` (string, optional): The new subdomain of the site.
  - `isPublished` (boolean, optional): Whether the site is published.

- **Response**:
  - `200 OK`: Site updated successfully. Returns the updated site object.
  - `400 Bad Request`: Validation error or at least one field is required to update the site.
  - `401 Unauthorized`: User is not authenticated.
  - `404 Not Found`: Site not found or you don't have permission to update it.
  - `500 Internal Server Error`: Error updating site.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Site updated successfully",
      "data": {
        "id": "site-id-1",
        "name": "Updated Site Name",
        "subdomain": "my-site-abc123",
        "isPublished": true,
        "projectId": "project-id-1",
        "createdAt": "2024-01-10T00:00:00.000Z",
        "updatedAt": "2024-01-11T00:00:00.000Z"
      }
    }
    ```

### `DELETE /api/projects/:projectId/site/:siteId`

Deletes a specific site by its ID.

- **Path Parameters**:
  - `projectId` (string, required): The ID of the project.
  - `siteId` (string, required): The ID of the site.

- **Response**:
  - `200 OK`: Site deleted successfully.
  - `401 Unauthorized`: User is not authenticated.
  - `404 Not Found`: Site not found or you don't have permission to delete it.
  - `500 Internal Server Error`: Error deleting site.
  - **Example Response**:

    ```json
    {
      "status": 200,
      "message": "Site deleted successfully"
    }
    ```

