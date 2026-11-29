import app from "./app.js";
import config from "./config/constants.js";
import connectDatabase from "./db/index.js";

connectDatabase()
  .then(() => {
    app.listen(config.PORT, () => {
      console.log(`SERVER IS RUNNING ON PORT:  ${config.PORT}`);
    });
  })
  .catch((err) => {
    console.log("ERROR CONNECTING TO DATABASE: ", err);
  });
