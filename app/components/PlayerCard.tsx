import React, { FC, useEffect, useState } from "react";
import { Player } from "../types/types";
import useMatch from "../hooks/MatchProvider";
import { Badge, Tooltip } from "antd";
import {
  GiTrophyCup,
  GiDart,
  GiCrown,
  GiBullseye,
  GiFireBowl,
  GiDiamonds,
  GiClover,
  GiRocket
} from "react-icons/gi";
import { FaFire, FaTrophy, FaMedal } from "react-icons/fa";

interface PlayerCardProps {
  player: Player;
  playerIndex: number;
  teamIndex: number;
}

interface BadgeInfo {
  icon: React.ComponentType<any>;
  color: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const PlayerCard: FC<PlayerCardProps> = ({
  player,
  playerIndex,
  teamIndex,
}) => {
  const { match, SetCurrentPlayerIndex, BiggestLegScorePlayer, BiggestMatchScorePlayer, GetPlayerMatchScores } = useMatch();
  const { name, playerId } = player;

  const silver = BiggestLegScorePlayer();
  const golden = BiggestMatchScorePlayer();
  const isActive = match?.teams[teamIndex].currentPlayerIndex === playerIndex;

  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [badges, setBadges] = useState<BadgeInfo[]>([]);

  // Calculate player statistics
  const playerScores = GetPlayerMatchScores(teamIndex, playerId);
  const totalScore = playerScores?.reduce((sum, score) => sum + score.score, 0) || 0;
  const throwCount = playerScores?.length || 0;
  const average = throwCount > 0 ? Math.round(totalScore / throwCount) : 0;
  const maxScore = playerScores?.reduce((max, score) => Math.max(max, score.score), 0) || 0;

  // Badge definitions with rarity system
  const getBadges = (): BadgeInfo[] => {
    const earnedBadges: BadgeInfo[] = [];

    // Perfect Game Badge (180 score)
    if (maxScore === 180) {
      earnedBadges.push({
        icon: GiRocket,
        color: "#7DF9FF",
        name: "Perfect",
        description: "Scored 180 points in a single throw!",
        rarity: 'legendary'
      });
    }

    // High Scorer Badge (160+ score)
    if (maxScore >= 160 && maxScore < 180) {
      earnedBadges.push({
        icon: GiFireBowl,
        color: "#FF6B6B",
        name: "Fire",
        description: "Scored 160+ points in a single throw",
        rarity: 'epic'
      });
    }

    // Sharp Shooter Badge (70+ average)
    if (average >= 70 && throwCount >= 5) {
      earnedBadges.push({
        icon: GiBullseye,
        color: "#FF4500",
        name: "Sharp Shooter",
        description: "Maintaining 70+ average",
        rarity: 'epic'
      });
    }

    // Match Champion Badge (highest score in match)
    if (playerId === golden?.playerId.playerId && teamIndex === golden?.teamId) {
      earnedBadges.push({
        icon: GiCrown,
        color: golden.score === 180 ? "#7DF9FF" : "#FFD700",
        name: golden.score === 180 ? "Perfect Champion" : "Match Champion",
        description: `Highest score in match: ${golden.score}`,
        rarity: golden.score === 180 ? 'legendary' : 'epic'
      });
    }

    // Leg Champion Badge (highest score in current leg)
    if (silver?.playerId.playerId !== golden?.playerId.playerId &&
      playerId === silver?.playerId.playerId &&
      teamIndex === silver?.teamId) {
      earnedBadges.push({
        icon: FaMedal,
        color: "#C0C0C0",
        name: "Leg Champion",
        description: `Highest score in leg: ${silver.score}`,
        rarity: 'rare'
      });
    }

    // Check Out Badge
    if (checkedOut) {
      earnedBadges.push({
        icon: GiDart,
        color: "#32CD32",
        name: "Finisher",
        description: "Successfully checked out a leg",
        rarity: 'rare'
      });
    }

    // Multiple Check Outs Badge
    const checkOutCount = match?.legs.filter((leg, legId) => {
      if (legId < (match?.currentLegIndex || 0)) {
        const lastThrow = leg.legScoreHistory[leg.legScoreHistory.length - 1];
        return lastThrow?.playerId.playerId === player.playerId && lastThrow?.teamId === teamIndex;
      }
      return false;
    }).length || 0;

    // Hot Streak Badge (3+ scores above 100)
    const highScores = playerScores?.filter(score => score.score >= 100).length || 0;
    if (highScores >= 3) {
      earnedBadges.push({
        icon: FaFire,
        color: "#FF69B4",
        name: "Hot Streak",
        description: `${highScores} throws above 100`,
        rarity: 'rare'
      });
    }

    // Diamond Badge (5+ scores above 140)
    const excellentScores = playerScores?.filter(score => score.score >= 140).length || 0;
    if (excellentScores >= 5) {
      earnedBadges.push({
        icon: GiDiamonds,
        color: "#00FFFF",
        name: "Diamond",
        description: `${excellentScores} throws above 140`,
        rarity: 'legendary'
      });
    }

    // Lucky Badge (scored exactly 111, 123, or 69)
    const luckyNumbers = [111, 123, 69];
    const hasLuckyScore = playerScores?.some(score => luckyNumbers.includes(score.score));
    if (hasLuckyScore) {
      earnedBadges.push({
        icon: GiClover,
        color: "#12b468ff",
        name: "Lucky",
        description: "Hit a lucky number!",
        rarity: 'rare'
      });
    }

    return earnedBadges;
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'drop-shadow-[0_0_8px_rgba(125,249,255,0.8)]';
      case 'epic': return 'drop-shadow-[0_0_6px_rgba(255,107,107,0.6)]';
      case 'rare': return 'drop-shadow-[0_0_4px_rgba(255,215,0,0.5)]';
      default: return '';
    }
  };

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'border-cyan-400 shadow-cyan-400/50';
      case 'epic': return 'border-purple-400 shadow-purple-400/50';
      case 'rare': return 'border-yellow-400 shadow-yellow-400/50';
      default: return 'border-gray-400 shadow-gray-400/30';
    }
  };

  useEffect(() => {
    if (!match) return;

    const result = match.legs.map((leg, legId) => {
      if (legId < match.currentLegIndex) {
        const lastThrow = leg.legScoreHistory[leg.legScoreHistory.length - 1];
        if (lastThrow) {
          return lastThrow.playerId.playerId === player.playerId && lastThrow.teamId === teamIndex;
        }
      }
      return false;
    });

    setCheckedOut(result.includes(true));
    setBadges(getBadges());
  }, [match]);

  return (
    <div className={`relative group flex-1/${match?.teams.length} text-center`}>
      {/* Badge Collection */}
      <div className={`${match?.matchSettings.enableTrophies ? "" : "invisible"} absolute z-20 -right-3 -top-5 flex flex-wrap justify-center items-center gap-1`}>
        {badges.slice(0, 3).map((badge, index) => {
          const IconComponent = badge.icon;
          return (
            <Tooltip key={index} title={
              <div className="text-center">
                <div className="font-semibold text-white">{badge.name}</div>
                <div className="text-xs text-gray-300">{badge.description}</div>
                <div className={`text-xs mt-1 ${badge.rarity === 'legendary' ? 'text-cyan-400' :
                    badge.rarity === 'epic' ? 'text-purple-400' :
                      badge.rarity === 'rare' ? 'text-yellow-400' : 'text-gray-400'
                  }`}>
                  {badge.rarity.toUpperCase()}
                </div>
              </div>
            } color="#1f2937">
              <div className={`
                relative w-10 h-10 flex justify-center items-center p-1 rounded-full border-2 backdrop-blur-sm
                ${getRarityBorder(badge.rarity)}
                hover:scale-110 transition-all duration-200
                ${badge.rarity === 'legendary' ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20' :
                  badge.rarity === 'epic' ? 'bg-gradient-to-br from-purple-500/20 to-pink-600/20' :
                    badge.rarity === 'rare' ? 'bg-gradient-to-br from-yellow-500/20 to-orange-600/20' :
                      'bg-gradient-to-br from-gray-500/20 to-gray-600/20'}
              `}>
                <IconComponent
                  color={badge.color}
                  size={20}
                  className={getRarityGlow(badge.rarity)}
                />
                {badge.rarity === 'legendary' && (
                  <div className="absolute inset-0 rounded-full animate-pulse bg-cyan-400/20"></div>
                )}
              </div>
            </Tooltip>
          );
        })}

        {/* Badge Counter */}
        {badges.length > 3 && (
          <Tooltip title={`${badges.length - 3} more badges`} color="#1f2937">
            <div className="bg-gradient-to-br from-indigo-500/30 to-purple-600/30 border-2 border-indigo-400 rounded-full w-7 h-7 flex items-center justify-center backdrop-blur-sm">
              <span className="text-xs font-bold text-indigo-200">+{badges.length - 3}</span>
            </div>
          </Tooltip>
        )}
      </div>

      {/* Player Card */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          SetCurrentPlayerIndex(teamIndex, playerIndex);
        }}
        className={`
          relative px-8 py-4 rounded-xl cursor-pointer transition-all duration-300 text-sm font-medium
          backdrop-blur-sm border-2 overflow-hidden group-hover:scale-[1.02]
          ${isActive
            ? "bg-gradient-to-br from-emerald-500/25 to-green-600/25 text-emerald-200 border-emerald-400/50 shadow-xl shadow-emerald-500/25"
            : "bg-gradient-to-br from-slate-800/40 to-slate-900/40 text-white/70 border-slate-600/30 hover:border-slate-500/50 hover:bg-gradient-to-br hover:from-slate-700/50 hover:to-slate-800/50"
          }
        `}
      >
        {/* Animated background for active player */}
        {isActive && (
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 via-transparent to-emerald-400/10 animate-pulse"></div>
        )}

        {/* Player Info */}
        <div className="relative z-10">
          <p className="text-xl font-bold mb-1">{name}</p>
        </div>

        {/* Rarity glow effect for legendary players */}
        {badges.some(badge => badge.rarity === 'legendary') && (
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400/5 via-transparent to-cyan-400/5 animate-pulse"></div>
        )}
      </div>
    </div>
  );
};

export default PlayerCard;