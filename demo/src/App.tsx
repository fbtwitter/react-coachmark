import React, { useContext, useState } from 'react';
import {
  CoachmarkProvider,
  CoachmarkContext,
  defaultLogger,
  noopAnalytics,
} from 'react-coachmark';
import type {
  CoachmarkAPIClient,
  CoachmarkDOMUtils,
  CoachmarkGroup,
} from 'react-coachmark';
import { mockTours } from './mockData';
import './App.css';

// Mock API Client
const apiClient: CoachmarkAPIClient = {
  async getDetail({ coachmarkId }) {
    console.log('Fetching tour:', coachmarkId);
    const tour = mockTours.find((t) => t.id === coachmarkId);
    if (!tour) {
      throw new Error(`Tour ${coachmarkId} not found`);
    }
    return { data: tour };
  },

  async getPreview({ coachmarkId }) {
    console.log('Fetching preview:', coachmarkId);
    const tour = mockTours.find((t) => t.id === coachmarkId);
    if (!tour) {
      throw new Error(`Tour ${coachmarkId} not found`);
    }
    return { data: { ...tour, group_scenario: tour.group_scenario.slice(0, 2) } };
  },

  async getScenario({ scenarioId }) {
    return { data: {} };
  },

  async completeScenario({ scenarioId, data }) {
    console.log('Completed scenario:', scenarioId);
  },

  async skipScenario({ scenarioId, data }) {
    console.log('Skipped scenario:', scenarioId);
  },

  async tsmActionTrigger(params) {
    console.log('TSM action triggered:', params);
  },
};

// Mock DOM Utils
const domUtils: CoachmarkDOMUtils = {
  checkElementReadiness: (selector) => {
    if (typeof selector === 'string') {
      return document.querySelector(selector);
    }
    return selector;
  },

  isElementVisible: (el) => {
    return el && (el as HTMLElement).offsetParent !== null;
  },
};

function DemoContent() {
  const { triggerCoachmark, isComplete, loading, error, skipGroup } =
    useContext(CoachmarkContext) || {};
  const [showLog, setShowLog] = useState(true);

  return (
    <div className="app-container">
      <header className="header">
        <h1>🎯 React Coachmark - Live Demo</h1>
        <p>
          Interactive guided tours for React apps built on{' '}
          <a href="https://driverjs.com" target="_blank" rel="noopener noreferrer">
            driver.js
          </a>
        </p>
      </header>

      <main className="main-content">
        <section className="demo-section">
          <h2>Demo Page</h2>
          <p>Click a tour button below to start. The highlights will guide you through features.</p>

          <div className="feature-grid">
            <div className="feature-card" id="feature-1">
              <h3>🚀 Get Started</h3>
              <p>Learn the basics of react-coachmark in 2 minutes.</p>
              <button onClick={() => triggerCoachmark?.({ coachmarkId: 'onboarding' })}>
                Start Tutorial
              </button>
            </div>

            <div className="feature-card" id="feature-2">
              <h3>📚 API Reference</h3>
              <p>Explore the complete API and adapter pattern.</p>
              <button onClick={() => triggerCoachmark?.({ coachmarkId: 'api-tour' })}>
                View API Tour
              </button>
            </div>

            <div className="feature-card" id="feature-3">
              <h3>⚙️ Configuration</h3>
              <p>See how to configure tours with metadata and callbacks.</p>
              <button
                onClick={() =>
                  triggerCoachmark?.({
                    coachmarkId: 'faq',
                    faq_title: 'How to Configure Tours?',
                  })
                }
              >
                FAQ: Configuration
              </button>
            </div>

            <div className="feature-card" id="feature-4">
              <h3>🎯 Actions</h3>
              <p>Explore step-by-step actions like click, input, and navigate.</p>
              <button onClick={() => triggerCoachmark?.({ coachmarkId: 'actions-demo' })}>
                Actions Tour
              </button>
            </div>
          </div>
        </section>

        <section className="demo-section controls-section">
          <h2>Quick Controls</h2>
          <div className="button-group">
            <button className="btn-primary" onClick={() => triggerCoachmark?.({ coachmarkId: 'onboarding' })}>
              ▶ Play Onboarding
            </button>
            <button
              className="btn-secondary"
              onClick={() => triggerCoachmark?.({ coachmarkId: 'api-tour', preview: true })}
            >
              👁 Preview Mode
            </button>
            <button className="btn-danger" onClick={skipGroup}>
              ⊗ Skip Current Tour
            </button>
            <button className="btn-info" onClick={() => setShowLog(!showLog)}>
              {showLog ? '🙈 Hide' : '👁 Show'} Logs
            </button>
          </div>
        </section>

        <section className="demo-section">
          <h2>Status</h2>
          <div className="status-grid">
            <div className="status-item">
              <span>Loading:</span>
              <strong>{loading ? '⏳ Yes' : '✅ No'}</strong>
            </div>
            <div className="status-item">
              <span>Complete:</span>
              <strong>{isComplete ? '✅ Yes' : '⏸ No'}</strong>
            </div>
            <div className="status-item">
              <span>Error:</span>
              <strong>{error ? '❌ ' + error.message : '✅ None'}</strong>
            </div>
          </div>
        </section>

        {showLog && (
          <section className="demo-section log-section">
            <h2>📋 Console Logs</h2>
            <p style={{ fontSize: '12px', color: '#666' }}>
              Open browser DevTools (F12) → Console tab to see detailed logs from react-coachmark
              during tour execution.
            </p>
            <div className="log-box">
              <p>✅ Demo app initialized</p>
              <p>✅ API client configured</p>
              <p>✅ 4 example tours loaded</p>
              <p>👉 Click a "Start Tour" button above to begin</p>
            </div>
          </section>
        )}

        <section className="demo-section info-section">
          <h2>ℹ️ About This Demo</h2>
          <div className="info-content">
            <h3>What is react-coachmark?</h3>
            <p>
              A flexible, type-safe React library for building guided tours and onboarding
              experiences on top of driver.js.
            </p>

            <h3>Features Demonstrated:</h3>
            <ul>
              <li>✅ Queue management for multiple tours</li>
              <li>✅ FAQ priority tours (interrupt current tour)</li>
              <li>✅ Preview mode for content creators</li>
              <li>✅ Lifecycle callbacks (onStart, onComplete, onSkip)</li>
              <li>✅ Metadata passing for consumer context</li>
              <li>✅ Custom DOM utilities</li>
              <li>✅ Error handling</li>
            </ul>

            <h3>Key Concepts:</h3>
            <ul>
              <li>
                <strong>Adapters:</strong> All external dependencies are injectable (API client,
                logger, analytics)
              </li>
              <li>
                <strong>Metadata:</strong> Pass custom data through tours via metadata parameter
              </li>
              <li>
                <strong>Lifecycle:</strong> React to tour events with onGroupStart,
                onGroupComplete, etc.
              </li>
              <li>
                <strong>FAQ Tours:</strong> Special priority mode for interrupting current tours
              </li>
            </ul>

            <h3>Try These:</h3>
            <ol>
              <li>Click "Start Tutorial" and follow the guided tour</li>
              <li>During a tour, click another tour button to see queue behavior</li>
              <li>Click "FAQ: Configuration" during a tour to see FAQ priority interrupt</li>
              <li>
                Click "Preview Mode" to see how tour creators can test before publishing
              </li>
              <li>Open DevTools Console (F12) to see detailed logs</li>
            </ol>

            <h3>Resources:</h3>
            <ul>
              <li>
                <a href="https://github.com/fbtwitter/react-coachmark" target="_blank">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href="https://npmjs.com/package/react-coachmark" target="_blank">
                  npm Package
                </a>
              </li>
              <li>
                <a href="https://driverjs.com" target="_blank">
                  driver.js Documentation
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Built with ❤️ by Reza Fauzi Augusdi (@fbtwitter) | MIT License | v0.1.0
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <CoachmarkProvider
      apiClient={apiClient}
      domUtils={domUtils}
      analytics={noopAnalytics}
      logger={defaultLogger}
      onGroupStart={(group) => {
        console.log('🎬 Tour started:', group.name);
      }}
      onGroupComplete={(group, completed) => {
        console.log('✅ Tour completed:', {
          tour: group.name,
          scenarios: completed,
        });
      }}
      onGroupSkip={(group) => {
        console.log('⊗ Tour skipped:', group.name);
      }}
      onStepNext={(index, step) => {
        console.log(`📍 Step ${index}:`, step.title);
      }}
    >
      <DemoContent />
    </CoachmarkProvider>
  );
}
