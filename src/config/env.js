export default class {
  constructor() {
    this.ENVIRONMENT = process.env.ENVIRONMENT || "development";
    this.MONGODB_URI = process.env.MONGODB_URI;
    this.APP_SECRET = process.env.APP_SECRET;
    this.PORT = process.env.PORT || 5000;
    this.ORIGINS = process.env.ORIGINS ? process.env.ORIGINS.split(",") : "*";

    this.ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
    this.ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY;

    this.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
    this.REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY;

    // OAuthGoogle
    this.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
    this.GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
    this.GOOGLE_OAUTH_REDIRECT_URI = process.env.GOOGLE_OAUTH_REDIRECT_URI;

    // Redirect after signin with google to web
    this.GOOGLE_OAUTH_REDIRECT_AFTER_SIGNIN_URI =
      process.env.GOOGLE_OAUTH_REDIRECT_AFTER_SIGNIN_URI;

    // Cloudinary URI
    this.CLOUDINARY_URL = process.env.CLOUDINARY_URL;

    // Validate variables
    this.validate();
  }

  validate() {
    if (
      this.ENVIRONMENT !== "development" &&
      this.ENVIRONMENT !== "production"
    ) {
      throw new Error(
        "ENVIRONMENT must be either 'development' or 'production'"
      );
    }

    if (!this.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined");
    }
    if (!this.APP_SECRET) {
      throw new Error("APP_SECRET is not defined");
    }
    if (!this.PORT) {
      throw new Error("PORT is not defined");
    }
    if (!this.ACCESS_TOKEN_SECRET) {
      throw new Error("ACCESS_TOKEN_SECRET is not defined");
    }
    if (!this.ACCESS_TOKEN_EXPIRY) {
      throw new Error("ACCESS_TOKEN_EXPIRY is not defined");
    }
    if (!this.REFRESH_TOKEN_SECRET) {
      throw new Error("REFRESH_TOKEN_SECRET is not defined");
    }
    if (!this.REFRESH_TOKEN_EXPIRY) {
      throw new Error("REFRESH_TOKEN_EXPIRY is not defined");
    }
    if (!this.CLOUDINARY_URL) {
      throw new Error("CLOUDINARY_URL is not defined");
    }
  }
}
