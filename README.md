# 🛡️ AI-Powered Parametric Insurance with Anti-Spoofing Defense

> **Tagline:** From **GPS trust** to **behavior trust** — making parametric insurance fraud-resistant at scale.

---

## 📌 Overview

Parametric insurance is fast and scalable, but heavily exposed to **GPS spoofing attacks**.  
In real-world scenarios, coordinated fraud rings (500+ users) can fake disruption claims and drain liquidity pools in real time.

This project introduces a **Multi-Layer Trust & Fraud Detection System** that computes a dynamic **Trust Score (0–100)** using independent, hard-to-spoof signals.

---

## ❗ Problem Statement

Traditional parametric systems often rely on GPS as the primary truth source.  
This is no longer sufficient because attackers can:

- Fake location coordinates
- Synchronize multiple fake users
- Trigger automated payouts at scale

**Result:** large financial losses and platform instability.

---

## ✅ Our Solution

Instead of trusting one signal, we fuse multiple layers:

- GPS (reference only)
- SIM + Cell Tower network behavior
- Device motion sensors
- Historical activity patterns
- Cross-user similarity and graph-level anomaly signals

This creates a robust **Trust Score engine** that detects both:

1. **Individual spoofing**
2. **Coordinated syndicate fraud**

---

## 🧠 Trust Score Architecture

## 1) GPS Layer (Fast but Untrusted)
- Initial location input
- Treated as a weak signal
- Always cross-validated with stronger evidence layers

---

## 2) SIM & Cell Tower Intelligence (Network Truth Layer)

### 🔬 Tower Transition Signature (TTS) — Core Innovation

TTS is a **network-level behavioral fingerprint** built from tower interaction dynamics, not just raw location matching.

Each session captures:

- Cell ID sequence
- Time spent per tower
- Handoff frequency
- Signal variation pattern

#### Real user pattern:
- Smooth transitions (A → B → C)
- Natural timing variance
- Dynamic signal fluctuations

#### Fraud pattern:
- Static tower while claiming movement
- Impossible long-distance jumps
- Repeated identical transitions across accounts

---

### 🕵️ Syndicate Detection via TTS
Fraud rings often show:

- Highly similar tower transition signatures
- Synchronized timing across users

**Detection rule:**  
> Different users, same network behavior ��� potential coordinated spoofing attack

---

### Why TTS is powerful
- Hard to fake at scale
- Requires physical-world consistency
- Degrades spoofing economics for attackers
- Still useful when GPS is compromised

---

## 3) Device Sensor Layer (Physical Reality Check)

- Accelerometer-based movement continuity
- Gyroscope orientation dynamics

**Expected behavior:**
- Genuine users: micro-movement variation
- Fraud users: static device during claimed activity

---

## 📊 Trust Score Calculation (0–100)

Inputs include:

- GPS consistency
- Tower Transition Signature confidence
- Device movement realism
- Network stability
- Historical behavioral credibility

| Score Range | Decision |
|------------|----------|
| 80–100 | Auto Approve |
| 50–79 | Under Review |
| 0–49 | Flag as Fraud |

---

## 🧱 Adversarial Defense Strategy

## 1) Individual Fraud Detection
- GPS vs tower mismatch
- No movement during active claim period
- Impossible travel speed/path

## 2) Collective Mobility Fingerprinting
Each user has a **Mobility DNA**:

- Route style
- Speed distribution
- Active-hour profile
- Tower handoff rhythm

## 3) Pattern Cloning Detection
Flags clusters where multiple users exhibit:

- Same claim timing
- Same behavior structure
- Same interaction cadence

## 4) Synchronization Anomaly Detection
Real users are not perfectly synchronized.  
Fraud rings often are.

## 5) Network Proximity Graph
Hidden links via:

- Shared IP ranges
- ISP/ASN clusters
- Device-level similarities

## 6) Impossibility Engine
Detects violations of physical plausibility:

- Zero movement over time
- Identical multi-user behavior
- Perfectly coordinated activity bursts

---

## ⚖️ Fairness & User Experience (UX)

To avoid harming genuine users:

- No instant rejection by default
- Mid-risk cases go to **Under Review**
- Passive re-verification first
- Lightweight fallback checks (selfie/motion prompt)
- Grace handling for temporary network instability

Only high-risk cases are escalated to manual review.

---

## 🚀 Key Advantages

- Reduces dependency on spoofable GPS
- Detects both solo and coordinated fraud
- Makes mass spoofing economically impractical
- Preserves fair experience for real workers
- Strengthens trust in parametric payout systems

---

## 🧭 Final Insight

We shift trust from **where users say they are** to **how they behave across independent systems**.  
This makes GPS spoofing significantly less effective and large-scale fraud operationally expensive.

---

## 🔮 Future Enhancements

- Telecom-grade API integration for richer tower metadata
- Graph Neural Networks (GNN) for real-time fraud clustering
- Privacy-preserving federated learning for cross-region intelligence
- On-device risk inference for low-latency verification

---

## 👥 Team

**Team Name:** `XPONENTIAL SYNERGY`  
**Hackathon:** `Guidewire DEVTrails 2026: Unicorn Chase`  

- **Nitin Kumar** – Product & Backend
- **Priyanshi Dixit** – Frontend & UX
- **Piyush Tiwari** – AI/ML & Data
- **Gaurav Mishra** – Integrations & DevOps

---


