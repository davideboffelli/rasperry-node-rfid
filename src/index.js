import { EventEmitter } from 'node:events';

/**
 * Kalman-like exponential smoothing for noisy RSSI signals.
 */
class RssiSmoother {
  constructor(alpha = 0.25) {
    this.alpha = alpha;
    this.state = new Map();
  }

  update(tagId, rawRssi) {
    const previous = this.state.get(tagId) ?? rawRssi;
    const smoothed = this.alpha * rawRssi + (1 - this.alpha) * previous;
    this.state.set(tagId, smoothed);
    return smoothed;
  }
}

/**
 * Sliding-window de-duplication to avoid noisy duplicate reads.
 */
class SlidingWindowDeduplicator {
  constructor(windowMs = 1200) {
    this.windowMs = windowMs;
    this.lastSeenByTag = new Map();
  }

  shouldEmit(tagId, timestamp) {
    const lastSeen = this.lastSeenByTag.get(tagId) ?? 0;
    const shouldEmit = timestamp - lastSeen > this.windowMs;

    if (shouldEmit) {
      this.lastSeenByTag.set(tagId, timestamp);
    }

    return shouldEmit;
  }
}

/**
 * Simulated reader to keep this repository self-contained.
 * Replace with GPIO/SPI/UART integration for real hardware.
 */
class SimulatedRfidReader extends EventEmitter {
  start() {
    const sampleTags = ['E2000017221101441890AA11', 'E2000017221101441890BB22'];

    this.interval = setInterval(() => {
      const tagId = sampleTags[Math.floor(Math.random() * sampleTags.length)];
      const rssi = -30 - Math.floor(Math.random() * 30);

      this.emit('read', {
        tagId,
        rssi,
        timestamp: Date.now(),
      });
    }, 350);
  }

  stop() {
    clearInterval(this.interval);
  }
}

class ModernRfidPipeline {
  constructor({ reader, dedupeWindowMs = 1200, alpha = 0.25 }) {
    this.reader = reader;
    this.deduplicator = new SlidingWindowDeduplicator(dedupeWindowMs);
    this.smoother = new RssiSmoother(alpha);
  }

  start() {
    this.reader.on('read', (event) => {
      const smoothedRssi = this.smoother.update(event.tagId, event.rssi);

      if (!this.deduplicator.shouldEmit(event.tagId, event.timestamp)) {
        return;
      }

      const payload = {
        tagId: event.tagId,
        rawRssi: event.rssi,
        smoothedRssi: Number(smoothedRssi.toFixed(2)),
        timestamp: new Date(event.timestamp).toISOString(),
      };

      console.log(JSON.stringify(payload));
    });

    this.reader.start();
  }
}

const reader = new SimulatedRfidReader();
const pipeline = new ModernRfidPipeline({
  reader,
  dedupeWindowMs: 1000,
  alpha: 0.22,
});

pipeline.start();

process.on('SIGINT', () => {
  reader.stop();
  process.exit(0);
});
