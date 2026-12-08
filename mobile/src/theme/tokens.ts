export interface AkPalette {
  bgCanvas: string;
  bgSurface: string;
  bgSoft: string;
  bgInverse: string;
  bgAccent: string;
  bgDangerSoft: string;
  bgWarnSoft: string;
  brandGreen: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textOnAccent: string;
  textDanger: string;
  textWarn: string;
  strokeSubtle: string;
}

export const LIGHT_PALETTE: AkPalette = {
  bgCanvas: '#f4f6f1',
  bgSurface: '#ffffff',
  bgSoft: '#e8f1e6',
  bgInverse: '#0e3b30',
  bgAccent: '#d6f25c',
  bgDangerSoft: '#fce8e6',
  bgWarnSoft: '#fdf2dc',
  brandGreen: '#15805a',
  textPrimary: '#12261f',
  textSecondary: '#5e6f67',
  textMuted: '#7a8a82',
  textInverse: '#ffffff',
  textOnAccent: '#0e3b30',
  textDanger: '#b42318',
  textWarn: '#946200',
  strokeSubtle: '#dfe5dc',
};

export const DARK_PALETTE: AkPalette = {
  bgCanvas: '#0b1512',
  bgSurface: '#14241e',
  bgSoft: '#1c332a',
  bgInverse: '#1b5e49',
  bgAccent: '#d6f25c',
  bgDangerSoft: '#3a1d1d',
  bgWarnSoft: '#362a14',
  brandGreen: '#4ccb92',
  textPrimary: '#eaf3ec',
  textSecondary: '#9db3a8',
  textMuted: '#7f968b',
  textInverse: '#ffffff',
  textOnAccent: '#0e3b30',
  textDanger: '#fda29b',
  textWarn: '#fcd34d',
  strokeSubtle: '#253d33',
};
