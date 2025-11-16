import express from "express";
import {
  joinCommunity,
  leaveCommunity,
  getCommunityMembers
} from "../controllers/memberController.js";

const router = express.Router();

