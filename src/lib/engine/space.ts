export interface MathPoint {
  x: number;
  y: number;
}

export interface PixelPoint {
  x: number;
  y: number;
}

export class CoordinateSpace {
  readonly dpr: number;
  private width: number;
  private height: number;
  private center: MathPoint;
  private frameHeight: number;

  constructor(width: number, height: number, dpr = 1, center: MathPoint = { x: 0, y: 0 }, frameHeight = 8) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.center = center;
    this.frameHeight = frameHeight;
  }

  get frameWidth(): number {
    return this.frameHeight * (this.width / this.height);
  }

  get pxPerUnit(): number {
    return this.height / this.frameHeight;
  }

  setSize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  setCenter(center: MathPoint): void {
    this.center = center;
  }

  setFrameHeight(frameHeight: number): void {
    this.frameHeight = frameHeight;
  }

  toPx(p: MathPoint): PixelPoint {
    return {
      x: this.width / 2 + (p.x - this.center.x) * this.pxPerUnit,
      y: this.height / 2 - (p.y - this.center.y) * this.pxPerUnit,
    };
  }

  toMath(px: PixelPoint): MathPoint {
    return {
      x: this.center.x + (px.x - this.width / 2) / this.pxPerUnit,
      y: this.center.y - (px.y - this.height / 2) / this.pxPerUnit,
    };
  }

  scalePx(len: number): number {
    return len * this.pxPerUnit;
  }
}
