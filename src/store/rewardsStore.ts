/**
 * Rewards System Store
 * 
 * Pre-configured rewards/loyalty system integration ready for future implementation.
 * Currently provides structure and types - will connect to backend when enabled.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RewardTier {
  id: string;
  name: string;
  minPoints: number;
  multiplier: number; // Points multiplier for this tier
  benefits: string[];
}

export interface RewardTransaction {
  id: string;
  userId: string;
  type: 'earn' | 'redeem';
  points: number;
  description: string;
  orderId?: string;
  createdAt: Date;
}

export interface RewardsState {
  // User points (keyed by userId for future multi-user support)
  userPoints: Record<string, number>;
  
  // Transaction history
  transactions: RewardTransaction[];
  
  // System configuration
  config: {
    enabled: boolean;
    pointsPerDollar: number; // How many points per $1 spent
    pointsToRedeemValue: number; // How many points = $1 off
    minRedeemPoints: number; // Minimum points to redeem
  };
  
  // Tier definitions
  tiers: RewardTier[];
  
  // Actions
  addPoints: (userId: string, points: number, description: string, orderId?: string) => void;
  redeemPoints: (userId: string, points: number, description: string) => boolean;
  getPoints: (userId: string) => number;
  getUserTier: (userId: string) => RewardTier | null;
  calculatePointsForOrder: (orderTotal: number, userId?: string) => number;
  getRedeemableValue: (points: number) => number;
}

const defaultTiers: RewardTier[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    minPoints: 0,
    multiplier: 1,
    benefits: ['Earn 1 point per $1 spent'],
  },
  {
    id: 'silver',
    name: 'Silver',
    minPoints: 500,
    multiplier: 1.25,
    benefits: ['Earn 1.25 points per $1 spent', 'Early access to sales'],
  },
  {
    id: 'gold',
    name: 'Gold',
    minPoints: 1500,
    multiplier: 1.5,
    benefits: ['Earn 1.5 points per $1 spent', 'Early access to sales', 'Exclusive offers'],
  },
  {
    id: 'platinum',
    name: 'Platinum',
    minPoints: 5000,
    multiplier: 2,
    benefits: ['Earn 2 points per $1 spent', 'Early access to sales', 'Exclusive offers', 'Free shipping on all orders'],
  },
];

export const useRewardsStore = create<RewardsState>()(
  persist(
    (set, get) => ({
      userPoints: {},
      transactions: [],
      config: {
        enabled: false, // Disabled until backend integration
        pointsPerDollar: 1,
        pointsToRedeemValue: 100, // 100 points = $1
        minRedeemPoints: 500, // Minimum 500 points to redeem ($5)
      },
      tiers: defaultTiers,

      addPoints: (userId, points, description, orderId) => {
        set((state) => {
          const currentPoints = state.userPoints[userId] || 0;
          const transaction: RewardTransaction = {
            id: crypto.randomUUID(),
            userId,
            type: 'earn',
            points,
            description,
            orderId,
            createdAt: new Date(),
          };
          return {
            userPoints: {
              ...state.userPoints,
              [userId]: currentPoints + points,
            },
            transactions: [...state.transactions, transaction],
          };
        });
      },

      redeemPoints: (userId, points, description) => {
        const state = get();
        const currentPoints = state.userPoints[userId] || 0;
        
        if (points < state.config.minRedeemPoints) {
          return false;
        }
        
        if (currentPoints < points) {
          return false;
        }

        set((state) => {
          const transaction: RewardTransaction = {
            id: crypto.randomUUID(),
            userId,
            type: 'redeem',
            points: -points,
            description,
            createdAt: new Date(),
          };
          return {
            userPoints: {
              ...state.userPoints,
              [userId]: (state.userPoints[userId] || 0) - points,
            },
            transactions: [...state.transactions, transaction],
          };
        });
        
        return true;
      },

      getPoints: (userId) => {
        return get().userPoints[userId] || 0;
      },

      getUserTier: (userId) => {
        const points = get().getPoints(userId);
        const tiers = get().tiers;
        
        // Find highest tier user qualifies for
        let userTier = tiers[0];
        for (const tier of tiers) {
          if (points >= tier.minPoints) {
            userTier = tier;
          }
        }
        
        return userTier;
      },

      calculatePointsForOrder: (orderTotal, userId) => {
        const state = get();
        const basePoints = Math.floor(orderTotal * state.config.pointsPerDollar);
        
        if (userId) {
          const tier = state.getUserTier(userId);
          if (tier) {
            return Math.floor(basePoints * tier.multiplier);
          }
        }
        
        return basePoints;
      },

      getRedeemableValue: (points) => {
        const { pointsToRedeemValue } = get().config;
        return points / pointsToRedeemValue;
      },
    }),
    {
      name: 'rewards-storage',
    }
  )
);
