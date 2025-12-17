export enum Tone {
  Conversational = 'Conversational',
  Professional = 'Professional',
  Academic = 'Academic',
  Storytelling = 'Storytelling',
  Witty = 'Witty',
}

export enum Complexity {
  Simple = 'Simple (Grade 8)',
  Standard = 'Standard',
  Advanced = 'Advanced (College)',
}

export interface HumanizeSettings {
  tone: Tone;
  complexity: Complexity;
  addIdioms: boolean;
  varySentenceLength: boolean;
}

export interface StreamChunk {
  text: string;
}
