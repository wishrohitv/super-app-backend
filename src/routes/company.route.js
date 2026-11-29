import { Router } from "express";
import {
  registerCompany,
  updateCompany,
  getCompany,
} from "../controllers/company.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, upload.single("logoFiles"), registerCompany);
router
  .route("/:companyId")
  .put(verifyJWT, upload.single("logoFiles"), updateCompany);

router.route("/").get(verifyJWT, getCompany);

export default router;
