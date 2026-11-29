import Env from "./env.js";

class Constants extends Env {
  constructor() {
    super();
    this.APP_NAME = "Super App Backend";

    this.DATABASE_NAME = "super_app_db";

    this.VERSION = "1.0.0";

    this.AUTHOR = "wishrohitv";

    this.FILES_UPLOAD_SIZE_LIMIT = 2 * 1024 * 1024; // 2 MB
  }
}
const config = new Constants();

export default config;
