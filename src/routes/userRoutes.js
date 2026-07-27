import express from "express";
import { home } from "../controllers/homeController.js";
import { solver } from "../controllers/solverController.js";
import { game } from "../controllers/gameController.js";
import { leaderboard } from "../controllers/leaderboardController.js";

const router = express.Router();

router.get("/", home);
router.get("/solver", solver);
router.get("/game", game);
router.get("/game/leaderboard", leaderboard);

export default router;