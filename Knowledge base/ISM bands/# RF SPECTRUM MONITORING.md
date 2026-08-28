# RF SPECTRUM MONITORING

**One additional signal. A better-informed response.**

RF monitoring adds an intelligence layer to the physical detection system by observing the electromagnetic environment around a detected track.

The system surveys a **300 MHz–6 GHz** range, establishing a baseline of normal RF activity and identifying deviations such as new emitters, unusual transmission patterns, and frequency-hopping behaviour.

**RF does not confirm the drone. Physical sensing does.**

RF adds context to the confirmed track.

---

## WIDEBAND SPECTRUM SURVEY

### 300 MHz → 6 GHz

The RF layer continuously monitors the spectrum and looks for activity that differs from the established environment.

### NEW EMITTERS

Previously unseen signals appearing in the monitored spectrum.

### UNUSUAL ACTIVITY

Transmission behaviour that deviates from the surrounding RF baseline.

### FREQUENCY HOPPING

Signals that rapidly move between frequencies rather than remaining on a single channel.

### DIRECTIONAL CUE

A coherent antenna array can estimate the bearing of an emitter, allowing RF activity to be correlated with a detected track.

### LINK CLASSIFICATION

RF behaviour becomes an attribute of the track.

The system does not need to identify an exact drone model from its radio signal. Instead, it extracts a coarse link classification that contributes to the overall threat assessment.

---

# RF LINK CLASSIFICATION

## ISM

### 2.4 GHz / 5.8 GHz

Common commercial wireless spectrum associated with conventional communication links.

**Implication:**

A communication-dependent platform may be susceptible to RF-based countermeasures.

---

## NON-ISM

### Outside the reference ISM bands

A detected transmission operating outside the selected ISM regions.

**Implication:**

Provides an additional signal for assessment and may contribute to earlier escalation.

---

## FREQUENCY HOPPING

### Rapidly changing frequency

A communication link that moves across frequencies rather than remaining on a fixed channel.

**Implication:**

Makes narrowband countermeasures more difficult to apply and may increase escalation priority.

---

## RF-SILENT

### No detectable active RF emission

The absence of a detected link is treated as meaningful information rather than a failed observation.

A platform may be autonomous, pre-programmed, or otherwise operating without a detectable active communication link.

**Implication:**

Communication-dependent countermeasures may be ineffective.

---

# RF RUNS IN PARALLEL

**It is an evidence channel — not a detection gate.**

RF activity alone cannot establish that an object is a drone.

### NON-ISM ≠ DRONE

Airfield environments contain many legitimate non-ISM emitters.

### ISM ≠ DRONE

Commercial wireless devices also operate within ISM spectrum.

### RF-SILENT ≠ SAFE

A threat may operate without an active RF communication link.

Instead, RF monitoring runs alongside the physical sensing pipeline:

###idk lowk

RF MONITORING
Detect and characterise RF activity
        ↓
PHYSICAL SENSING
Confirm and track the object
        ↓
TRACK FUSION
Attach RF attributes to the confirmed track
        ↓
DECISION ENGINE
Combine RF, kinematic and visual evidence

FROM SPECTRUM TO DECISION

The value of RF is not the signal alone — it is the context it adds.

A confirmed track can carry information about:

WHAT IT IS

Object and airframe classification

HOW IT MOVES

Kinematic and flight behaviour

HOW IT COMMUNICATES

ISM, non-ISM, hopping or RF-silent

WHERE IT IS

Estimated position and RF bearing

Together, these signals provide the decision engine with a more complete picture of the threat.

SPECTRUM MAP
WIDEBAND SURVEY — 300 MHz TO 6 GHz

Interactive spectrum reference

300 MHz                                                     6 GHz
│──────────────────────────────────────────────────────────────│
│                                                              │
│                         │                                    │
│                         │                                    │
│                         ▼                                    │
│                    2.4 GHz                                  │
│                    ███████                                   │
│                       ISM                                    │
│                                                              │
│                                             │                │
│                                             ▼                │
│                                          5.8 GHz             │
│                                          ███████              │
│                                             ISM              │
│                                                              │
└──────────────────────────────────────────────────────────────┘
INTERACTION / UI INSTRUCTION

Use a horizontal draggable spectrum bar spanning 300 MHz–6 GHz.

As the user moves across the spectrum:

Display the current frequency
Highlight the 2.4 GHz and 5.8 GHz ISM reference regions
Show detected emitters as vertical markers
Use a distinct marker for the direction-finding bearing
If applicable, indicate frequency-hopping activity across multiple points rather than as a single fixed-frequency marker
Suggested labels

300 MHz

1 GHz

2 GHz

2.4 GHz — ISM

3 GHz

4 GHz

5 GHz

5.8 GHz — ISM

6 GHz

The spectrum view represents the system's 300 MHz–6 GHz monitoring range. Highlighted 2.4 GHz and 5.8 GHz regions serve as ISM reference points for link classification.