# Understanding the AI lab

These projects were built with AI assistance. Describe that accurately, and learn the code before discussing implementation choices in interviews.

## ContextLens

Pipeline: split paragraphs into overlapping word chunks, lowercase and tokenize, remove stop words, calculate document frequencies, form TF-IDF vectors, and rank by cosine similarity. The interface returns verbatim passages and matching terms, so visitors can inspect the evidence.

Try an out-of-vocabulary query; it should abstain. Try synonymous words; lexical matching can miss them. A useful next extension is comparing this baseline with embeddings using a labeled relevance dataset. Never describe the current implementation as semantic retrieval or generative question answering.

Discuss: why inverse document frequency matters, the effect of chunk boundaries, why cosine normalizes vector length, and how retrieval precision differs from answer correctness.

## SignalSense

Pipeline: aggregate token counts by class, apply Laplace smoothing, compute class log priors and word log likelihoods, and normalize the two scores using a stable exponential calculation. Unknown words are ignored; wholly unfamiliar input returns an unknown result. Token log-odds expose which known words favor each class.

Try a positive review, a negative review, an unfamiliar domain, negation, and sarcasm. Add custom examples and observe retraining. The built-in dataset is intentionally small and synthetic, so model scores cannot be advertised as real-world accuracy.

Discuss: conditional independence, smoothing, log space, class imbalance, calibration, data leakage, and held-out evaluation. Useful extensions include n-grams, a real licensed dataset, and a fixed train/test split.

## ClusterLab

Pipeline: initialize centers, assign each point to its nearest center using squared Euclidean distance, update centers to assigned means, and repeat until movement is small. An empty cluster keeps its prior center. The interface reports sum of squared distances, iteration count, and point count.

Try changing K, generating new samples, adding outliers, clearing the canvas, and running with fewer points than centers. Understand why feature scale, initialization and outliers matter. K-means does not discover a universal correct number of groups or guarantee the global optimum.

Discuss: objective function, local minima, convergence, empty cluster policies, K-means++ initialization and silhouette analysis.

## EvalStudio

Inputs are a score in [0,1] and binary ground-truth label. Prediction is positive when score >= threshold. Count TP/FP/TN/FN before deriving precision, recall, accuracy and F1. The histogram shows score distribution and the matrix exposes error types. Export JSON to reproduce a chosen threshold's metrics.

Try all-positive predictions, all-negative predictions, imbalanced examples and malformed CSV. Zero-denominator precision/recall is explicitly defined as zero. No model training occurs in this project.

Discuss: the business cost of false positives versus false negatives, choosing thresholds on validation data, the danger of selecting a threshold on the test set, and why accuracy can be misleading for imbalanced data.
