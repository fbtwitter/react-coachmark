import React from 'react';

// Logger adapter
export interface CoachmarkLogger {
  info(label: string, ...args: unknown[]): void;
  warn(label: string, ...args: unknown[]): void;
  error(label: string, ...args: unknown[]): void;
}

// Analytics adapter
export interface CoachmarkAnalytics {
  track(event: string, props: Record<string, unknown>): void;
}

// DOM utilities adapter
export interface CoachmarkDOMUtils {
  checkElementReadiness(selector: string | Element, opts?: Record<string, unknown>): Element | null;
  isElementVisible(el: Element): boolean;
  getDeviceSignature?(): Promise<string>;
}

// Coachmark data types
export interface CoachmarkStep {
  element?: string;
  step?: number;
  title: string;
  subtitle: string;
  position?: string;
  alignment?: string;
  track_id?: string;
  properties?: Record<string, unknown>;
}

export interface CoachmarkScenarioData {
  id: string | number;
  name: string;
  scenario_id: string | number;
  starting_page?: string;
  steps: CoachmarkStep[];
  button_next?: string;
  button_complete?: string;
  button_skip?: string;
  celebration_on_complete?: string;
}

export interface CoachmarkGroup {
  id: string | number;
  group_id?: string | number;
  name: string;
  group_name?: string;
  group_scenario: CoachmarkScenarioData[];
  starting_page?: string;
  isFAQ?: boolean;
  faq_title?: string;
  autoNavigate?: boolean;
  metadata?: Record<string, unknown>;
}

// API client adapter
export interface CoachmarkAPIClient {
  getDetail(params: { coachmarkId: string | number }): Promise<{ data: CoachmarkGroup }>;
  getPreview(params: { coachmarkId: string | number }): Promise<{ data: CoachmarkGroup }>;
  getScenario(params: { scenarioId: string | number }): Promise<{ data: CoachmarkScenarioData }>;
  completeScenario(params: { scenarioId: string | number; data: unknown }): Promise<void>;
  skipScenario(params: { scenarioId: string | number; data: unknown }): Promise<void>;
}

// Overlay/modal render props
export interface CoachmarkOverlayProps {
  isOpen: boolean;
  onContinue: () => void;
  onSkip: () => void;
  metadata: Record<string, unknown>;
}

// Trigger options
export interface TriggerCoachmarkOptions {
  coachmarkId: string | number;
  preview?: boolean;
  data?: Record<string, unknown>;
  faq_title?: string;
  autoNavigate?: boolean;
  metadata?: Record<string, unknown>;
}

// Context value type
export interface CoachmarkContextValue {
  loading: boolean;
  error: Error | null;
  isComplete: boolean;
  isPreviewMode: boolean;
  setIsPreviewMode: (value: boolean) => void;
  groupData: CoachmarkGroup | null;
  currentScenario: CoachmarkScenarioData | undefined;
  triggerCoachmark: (options: TriggerCoachmarkOptions) => Promise<void>;
  skipGroup: () => void;
  driver: any;
  queueLength: number;
  currentRunningGroup: string | null;
  hasInterruptedItem: boolean;
}

// Provider props
export interface CoachmarkProviderProps {
  children: React.ReactNode;
  apiClient: CoachmarkAPIClient;
  domUtils: CoachmarkDOMUtils;
  analytics?: CoachmarkAnalytics;
  logger?: CoachmarkLogger;
  onGroupStart?: (groupData: CoachmarkGroup) => void;
  onGroupComplete?: (groupData: CoachmarkGroup, completedScenarios: string[]) => void;
  onGroupSkip?: (groupData: CoachmarkGroup) => void;
  onStepNext?: (stepIndex: number, stepData: CoachmarkStep) => void;
  renderOverlay?: (props: CoachmarkOverlayProps) => React.ReactNode;
}
