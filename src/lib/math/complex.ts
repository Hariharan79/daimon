export interface Complex {
  re: number;
  im: number;
}

export function complex(re: number, im = 0): Complex {
  return { re, im };
}

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function mul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

export function exp(z: Complex): Complex {
  const magnitude = Math.exp(z.re);
  return { re: magnitude * Math.cos(z.im), im: magnitude * Math.sin(z.im) };
}

function sqrtComplex(z: Complex): Complex {
  const r = Math.hypot(z.re, z.im);
  const re = Math.sqrt((r + z.re) / 2);
  const im = Math.sign(z.im || 1) * Math.sqrt((r - z.re) / 2);
  return { re, im };
}

export function quadraticRoots(a: number, b: number, c: number): [Complex, Complex] {
  if (a === 0) {
    if (b === 0) {
      throw new Error("At least one of a or b must be non-zero.");
    }
    const root = complex(-c / b);
    return [root, root];
  }

  const discriminant = complex(b * b - 4 * a * c);
  const root = sqrtComplex(discriminant);
  return [
    complex((-b + root.re) / (2 * a), root.im / (2 * a)),
    complex((-b - root.re) / (2 * a), -root.im / (2 * a)),
  ];
}
