import type { LevelSuggestion } from "../types";
import { levelDown, levelUp, parseLevel } from "../utils/level-utils";

export function suggestLevelChange(
  currentLevel: string,
  rollingAccuracy: number
): LevelSuggestion {
  const level = parseLevel(currentLevel);
  if (rollingAccuracy >= 85) {
    const next = levelUp(level);
    if (next === level) {
      return {
        type: "none",
        message: "You are at the highest level.",
        rollingAccuracy,
      };
    }
    return {
      type: "up",
      message: `Strong week (${rollingAccuracy.toFixed(0)}% accuracy). Consider moving to ${next}.`,
      rollingAccuracy,
    };
  }
  if (rollingAccuracy < 50 && rollingAccuracy > 0) {
    const next = levelDown(level);
    if (next === level) {
      return {
        type: "none",
        message: "Consider reviewing foundations.",
        rollingAccuracy,
      };
    }
    return {
      type: "down",
      message: `This week was difficult (${rollingAccuracy.toFixed(0)}% accuracy). Consider ${next} materials.`,
      rollingAccuracy,
    };
  }
  return {
    type: "none",
    message: "",
    rollingAccuracy,
  };
}
