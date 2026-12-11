<!-- Setup Instructions -->
# Setup Instructions
To set up the project, follow these steps:

pre-requisites:
- Node.js (version 24 or higher)
- npm (Node Package Manager)
- MongoDB (for database)
- Cloudinary account (for image storage)

1. **Clone the Repository**: Start by cloning the repository to your local machine using the following command:
   ```bash
   git clone https://github.com/wishrohitv/super-app-backend.git
   ```

2. **Navigate to the Project Directory**: Change your current directory to the project folder:
   ```bash
   cd super-app-backend
   ```

3. **Install Dependencies**: Install the required dependencies using npm:
   ```bash
   npm install
   ```

4. **Configure Environment Variables**: Create a `.env` file in the root directory of the project and add the necessary environment variables. file for the required variables.
    ```env
    MONGODB_URI=mongodb://127.0.0.1:27017
    APP_SECRET=Yoursecret
    PORT=4000
    ORIGINS=http://localhost:44279/
    ACCESS_TOKEN_SECRET=Accesstokensecret
    ACCESS_TOKEN_EXPIRY=3hour
    REFRESH_TOKEN_SECRET=Refreshtoken
    REFRESH_TOKEN_EXPIRY=1day
    
    # OAuthGoogle
    GOOGLE_CLIENT_ID=
    GOOGLE_CLIENT_SECRET=
    GOOGLE_OAUTH_REDIRECT_URI=http://localhost:4000/api/v1/auth/oauth/google/callback
    
    # Redirect after signin with google to web page
    GOOGLE_OAUTH_REDIRECT_AFTER_SIGNIN_URI=http://localhost:8000
    
    # Cloudinary URI
    CLOUDINARY_URL=
    
    
    ADMIN_EMAIL=wishrohitv@outlook.com
    ADMIN_PASSWORD=passoword
    ADMIN_NAME=wishrohitv
    ```

5. **Start the Server**: Start the development server using the following command:
    ```bash
    npm run dev
    ``` 
6. **Access the Application**: Once the server is running, you can access the application at `http://localhost:4000`.  