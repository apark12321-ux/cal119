export type CalculatorCategory =
  | 'labor'
  | 'finance'
  | 'loan-estate'
  | 'estate-admin'
  | 'commerce'
  | 'education'
  | 'everyday-date'
  | 'health-sci';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface SEOContent {
  intro: string;
  formulaTitle: string;
  formulaDesc: string;
  formulaEquation?: string;
  howToUse: string[];
  faqs: FAQItem[];
  precautions: string[];
}

export interface CalculatorDef {
  id: string;
  name: string;
  title: string;
  category: CalculatorCategory;
  iconName: string;
  shortDesc: string;
  seo: SEOContent;
}
