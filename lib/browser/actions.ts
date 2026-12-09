// GitHub Pages sürümü: app/actions.ts yerine bu dosya kullanılır (next.config.ts, PAGES_BUILD=1).
// Oyun servisi tarayıcıda koşar; öğrenilenler bu tarayıcının localStorage'ında kalır.
import { createGameService, type GameService } from "@/lib/game/service";
import { createMemoryStore, type MemorySnapshot } from "@/lib/store/memory";
import type { GameStore } from "@/lib/store/types";
import { getTree } from "@/lib/tree";
import type { ActionResult, NextStepResult } from "@/lib/types";

const STORAGE_KEY = "akilli-tahmin.v1";
/** Tarayıcıda hız sınırı yalnız döngü hatasına karşı; oyuncuyu durdurmamalı. */
const RATE_LIMIT_PER_MINUTE = 600;
const IP = "tarayici";

let store: GameStore | null = null;
let service: GameService | null = null;

function readSnapshot(): MemorySnapshot | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as MemorySnapshot) : undefined;
  } catch {
    return undefined;
  }
}

/** Bu tarayıcının deposu. Kayıt bozuksa ya da localStorage kapalıysa boş bellekle başlar. */
export function getBrowserStore(): GameStore {
  store ??= createMemoryStore({
    initial: readSnapshot(),
    onChange(snapshot) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Kota dolu ya da gizli pencere: oyun sürer, yalnız kalıcı kayıt olmaz.
      }
    },
  });
  return store;
}

function getService(): GameService {
  service ??= createGameService({
    tree: getTree(),
    store: getBrowserStore(),
    guesser: null,
    env: {
      RATE_LIMIT_PER_MINUTE,
      ENGINE_MIN_GAMES: 25,
      ENTITY_MIN_GAMES: 2,
      IP_HASH_SALT: undefined,
    },
  });
  return service;
}

export async function nextStep(input: unknown): Promise<ActionResult<NextStepResult>> {
  return getService().nextStep(input, IP);
}

export async function submitFeedback(input: unknown): Promise<ActionResult<{ gameId: string }>> {
  return getService().submitFeedback(input, IP);
}

export async function submitAnswer(input: unknown): Promise<ActionResult<{ learned: true }>> {
  return getService().submitAnswer(input, IP);
}
