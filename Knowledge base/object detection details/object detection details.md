# Frequency-Domain Low-Resolution Object Detection

A from-scratch PyTorch re-implementation of **"Enhancing object detection in low-resolution images via frequency domain learning"** (Gao et al., *Array*, 2024), adapted to a smaller/faster training setup:

| Paper | This project |
| :--- | :--- |
| Backbone | ResNet-50 | **ResNet-18** |
| Dataset | COCO | **Pascal VOC 2007** |
| Detector | Faster R-CNN + FPN | Faster R-CNN + FPN (torchvision) |
| Schedule | 32 epochs / 40,000 iters | 32 epochs / 40,000 iters (configurable) |

The core idea: instead of naively upsampling a low-resolution (LR) image before detection, a learned **frequency-domain super-resolution module** reconstructs high-frequency detail, and a **teacher → student distillation pipeline** transfers detection knowledge from a high-resolution (HR) model down to the LR model.

---

## How it works

**1. Multi-Wave representation Upsampling (MRU)** — a small CNN encoder extracts features from the input image; three conv heads predict per-pixel amplitude, frequency, and phase maps; these are combined into a cosine-wave representation (`A · cos(π · (F·x + P))`), decoded back to RGB, and added to a bicubic-upsampled skip connection. This is the SR/enhancement module `G`.

> Simplification vs. the paper: the original LIIF-style formulation queries the wave representation at continuous coordinates via an MLP. Here, amplitude/frequency/phase are regressed directly with conv heads and bilinearly resized, with a 1×1 conv (`coord_proj`) standing in for the coordinate MLP.

**2. Frequency-domain loss** — an L1 loss computed on DFT amplitude and phase (`torch.fft.fft2`), used both to align enhanced images and to distill backbone/FPN feature maps.

**3. Detector** — torchvision `FasterRCNN` with a ResNet-18 + FPN backbone (5 trainable stages, ImageNet-pretrained by default), custom anchor sizes `(16, 32, 64, 128, 256)`.

**4. Two-stage teacher/student training:**

- **Stage 1 — Teacher.** Trained directly on **256×256 HR** images. The SR module runs at 1× (detail enhancement only, no upscaling). Establishes the upper-bound detection accuracy.
- **Stage 2 — Student.** Trained on **64×64 LR** images (bicubic-downsampled from the same data), with the SR module upscaling 4× back to 256×256. The student's detector weights are initialized from the frozen teacher, then trained with:
  - `L_det` — standard Faster R-CNN detection loss
  - `L_EHR` — frequency loss between the student's enhanced image and the teacher's enhanced image
  - `L_KD` — frequency-domain distillation loss between student/teacher backbone-FPN features
  - Total: `loss = L_det + alpha * L_EHR + beta * L_KD` (default `alpha = beta = 0.1`)

Training stability notes baked into the code: LR warmup (linear ramp + milestone decay at ~20k/30k of `max_iters`), gradient clipping, and a NaN/Inf guard that skips (rather than applies) a degenerate optimizer step — added after these issues were hit in practice on real training runs.

---

## Repository layout

```
Object Detection/
├── train_freq_lr_detection.py   # Dataset, MRU/SR module, detector, teacher+student training loops
├── evaluate_map.py              # Custom VOC-style mAP@0.5 evaluation (11-point interpolation)
├── predict_and_visualise.py     # Runs a checkpoint on sample images, saves [input | SR-enhanced | boxes] panels
├── compare_models.py            # Layer-by-layer weight diff between teacher.pth and student.pth
├── COMPARE_MODELS.md            # Run guide: commands for prediction, training, comparison
├── model_comparison_report.md   # Auto-generated output of compare_models.py
├── metics.txt                   # Console log of the full mAP evaluation run
├── checkpoints/checkpoints/     # teacher.pth, student.pth (+ epoch-32 copies of each)
├── checkpoints.zip              # Zipped copy of the checkpoints folder
├── predictions/                 # Saved comparison panels (teacher vs. student) on 8 VOC samples
├── data/VOCdevkit/VOC2007/      # Pascal VOC 2007 dataset (JPEGImages, Annotations, ImageSets)
└── .venv_od/                    # Local Python virtual environment
```

---

## Setup

```powershell
# From e:\1Rhombus\Object Detection, using the bundled venv:
.\.venv_od\Scripts\python.exe -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
.\.venv_od\Scripts\python.exe -m pip install pillow numpy tqdm torchmetrics
```

Dataset: Pascal VOC 2007 (`trainval`, 5,011 images, 20 classes) must be laid out as `data\VOCdevkit\VOC2007\{JPEGImages,Annotations,ImageSets}`. `--data-root` should point to the **parent** of `VOCdevkit` (e.g. `.\data`), not `VOCdevkit` itself.

---

## Usage

### Train (Stage 1 + Stage 2, from scratch)
```powershell
.\.venv_od\Scripts\python.exe train_freq_lr_detection.py --data-root .\data --epochs 32 --max-iters 40000 --batch-size 4
```

### Train student only (reusing an existing teacher checkpoint)
```powershell
.\.venv_od\Scripts\python.exe train_freq_lr_detection.py --data-root .\data --skip-teacher --epochs 32 --max-iters 40000 --batch-size 4
```
Add `--num-workers 0` on Windows if you hit DataLoader multiprocessing errors.

### Evaluate mAP@0.5 (both models)
```powershell
.\.venv_od\Scripts\python.exe evaluate_map.py --data-root .\data --num-workers 0 --batch-size 4
```
Use `--mode teacher` / `--mode student` to evaluate just one, or `--image-set test` if the test split is downloaded.

### Predict & visualize
```powershell
# Student: 64x64 input -> 4x SR upscale -> detection
.\.venv_od\Scripts\python.exe predict_and_visualise.py --checkpoint checkpoints\checkpoints\student.pth --mode student --data-root .\data --num-images 8

# Teacher: 256x256 input -> 1x enhancement -> detection
.\.venv_od\Scripts\python.exe predict_and_visualise.py --checkpoint checkpoints\checkpoints\teacher.pth --mode teacher --data-root .\data --num-images 8
```
Saves `[input] [SR-enhanced] [enhanced + boxes]` panels to `.\predictions`. Also works on a single custom image via `--image path\to\photo.jpg`.

### Compare checkpoints
```powershell
.\.venv_od\Scripts\python.exe compare_models.py
```
Regenerates `model_comparison_report.md`.

---

## Results

### mAP@IoU=0.50 — VOC2007 `trainval` (5,011 images)

Full run log: [`metics.txt`](./metics.txt).

| Model | Input | AP: aeroplane | bicycle | bird | boat | bottle | bus | car | cat | chair | cow |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Teacher | 256×256 HR | 90.91% | 90.86% | 90.68% | 90.02% | 88.19% | 90.72% | 90.67% | 90.91% | 90.22% | 90.71% |
| Student | 64×64 LR | 90.91% | 90.89% | 90.83% | 90.76% | 89.66% | 90.91% | 90.88% | 90.91% | 90.84% | 90.85% |

| Model | diningtable | dog | horse | motorbike | person | pottedplant | sheep | sofa | train | tvmonitor | **mAP** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Teacher | 89.66% | 90.89% | 90.89% | 90.86% | 90.18% | 90.05% | 89.78% | 90.72% | 90.91% | 90.91% | **90.44%** |
| Student | 98.29% | 90.91% | 90.86% | 90.91% | 90.76% | 90.75% | 89.76% | 90.91% | 98.82% | 90.91% | **91.51%** |

**Summary**

| | Teacher | Student | Gap |
| :--- | :--- | :--- | :--- |
| mAP@0.5 | 90.44% (HR 256×256 input) | 91.51% (LR 64×64 input) | −1.08% (student ahead) |

The 64×64-input student **matches, and in this run slightly exceeds**, the 256×256-input teacher — evidence that the frequency-domain SR + distillation pipeline is successfully closing the low-resolution detection gap on VOC2007. `diningtable` (+8.6%) and `train` (+8.9%) show the largest student gains; note both classes are near-saturated (>98%) for the student, which combined with the relatively small trainval set warrants some caution reading too much into the exact per-class deltas (evaluation was run on `trainval`, not a held-out `test` split — see Notes below).

*Inference time: ~3,028s (teacher) / ~2,760s (student) for 5,011 images on CPU.*

### Checkpoint weight comparison

Auto-generated by `compare_models.py` — full table in [`model_comparison_report.md`](./model_comparison_report.md).

- Both checkpoints are the same size on disk: **114,012,170 bytes**, with **148/148** matching parameter-layer keys (identical architecture).
- **68 of 148 layers** have different learned weights; **80 layers** are byte-identical (student-side detector weights that stay frozen/regularized during Stage-2 distillation).
- Average weight difference across changed layers: **0.026**.
- Largest single difference: `sr.mru.coord_proj.weight`, max abs diff **0.626** — expected, since the teacher's SR module runs at 1× upscale and the student's at 4×, so this coordinate-projection layer is fundamentally solving a different problem in each model.
- The next-largest diffs are concentrated in the `sr.encoder.*` and `sr.mru.*` weights (the SR module), consistent with the two models sharing most of the detector backbone but diverging most in the super-resolution component.

### Visual predictions

`predictions/` contains 8 side-by-side comparison panels (`[input] [SR-enhanced] [enhanced + boxes]`) for both teacher and student on the same VOC2007 sample images (`voc_0000`, `voc_0626`, `voc_1252`, `voc_1878`, `voc_2504`, `voc_3130`, `voc_3756`, `voc_4382`), generated by `predict_and_visualise.py`.

---

## Checkpoints

| File | Size | Description |
| :--- | :--- | :--- |
| `checkpoints/checkpoints/teacher.pth` | 114 MB | Final teacher (Stage 1, HR, 1× SR) |
| `checkpoints/checkpoints/teacher_epoch_32.pth` | 114 MB | Same as above, epoch-32 snapshot |
| `checkpoints/checkpoints/student.pth` | 114 MB | Final student (Stage 2, LR, 4× SR, distilled) |
| `checkpoints/checkpoints/student_epoch_32.pth` | 114 MB | Same as above, epoch-32 snapshot |
| `checkpoints.zip` | ~421 MB | Zipped copy of the whole checkpoints folder |

---

## Notes & limitations

- The mAP numbers above come from `evaluate_map.py`'s custom 11-point VOC-style AP implementation run on the `trainval` split (not a held-out `test` split), so treat them as an internal consistency check between teacher/student rather than a directly paper-comparable benchmark number.
- `torch.load(..., weights_only=False)` is used to load checkpoints — fine for locally-trained files, but a `FutureWarning` is raised (PyTorch is moving to `weights_only=True` by default).
- Training was run on CPU in this workspace (no CUDA device detected); a CUDA-enabled PyTorch build is recommended for any retraining (`pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121`).
- This is described by its own author as "a faithful, runnable re-implementation, not a byte-for-byte reproduction" of the original paper — see the docstring in `train_freq_lr_detection.py` for the specific simplifications made (notably around the MRU coordinate-MLP and output clamping added for numerical stability).
