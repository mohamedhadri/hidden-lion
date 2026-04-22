import { CardType } from './types';
import { Rng, defaultRng } from './rng';

/**
 * Manages the law card deck (كومة السحب والإهمال)
 * 6 green (مطلب شعبي) + 11 red (إجراء قمعي) = 17 total
 */
export class Deck {
  private drawPile: CardType[] = [];
  private discardPile: CardType[] = [];
  private rng: Rng;

  constructor(rng: Rng = defaultRng) {
    this.rng = rng;
    this.reset();
  }

  /** Create a fresh deck with 6 green + 11 red, shuffled */
  reset(): void {
    this.drawPile = [];
    this.discardPile = [];

    // 6 People's Demands (green)
    for (let i = 0; i < 6; i++) {
      this.drawPile.push(CardType.PEOPLES_DEMAND);
    }
    // 11 Oppressive Measures (red)
    for (let i = 0; i < 11; i++) {
      this.drawPile.push(CardType.OPPRESSIVE_MEASURE);
    }

    this.shuffle();
  }

  /** Fisher-Yates shuffle */
  private shuffle(): void {
    for (let i = this.drawPile.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [this.drawPile[i], this.drawPile[j]] = [this.drawPile[j], this.drawPile[i]];
    }
  }

  /**
   * Draw cards from the top of the deck.
   * If not enough cards, shuffle discard pile back in first.
   */
  draw(count: number): CardType[] {
    if (this.drawPile.length < count) {
      this.reshuffleDiscard();
    }

    const drawn = this.drawPile.splice(0, count);
    return drawn;
  }

  /** Peek at top N cards without removing them */
  peek(count: number): CardType[] {
    if (this.drawPile.length < count) {
      this.reshuffleDiscard();
    }
    return this.drawPile.slice(0, count);
  }

  /** Add cards to the discard pile */
  discard(cards: CardType[]): void {
    this.discardPile.push(...cards);
  }

  /** Shuffle discard pile back into draw pile */
  private reshuffleDiscard(): void {
    this.drawPile.push(...this.discardPile);
    this.discardPile = [];
    this.shuffle();
  }

  /** Get the top card (for chaos mechanic) */
  drawOne(): CardType | null {
    if (this.drawPile.length === 0) {
      this.reshuffleDiscard();
    }
    if (this.drawPile.length === 0) return null;
    return this.drawPile.shift()!;
  }

  getDrawPileCount(): number {
    return this.drawPile.length;
  }

  getDiscardPileCount(): number {
    return this.discardPile.length;
  }

  getDrawPile(): CardType[] {
    return [...this.drawPile];
  }

  getDiscardPile(): CardType[] {
    return [...this.discardPile];
  }
}
