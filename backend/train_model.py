"""
=========================================
Optimized Fake Review Detection - Training Script
High Accuracy | SMOTE | TF-IDF | Sentiment | Ensemble
=========================================
"""

import pandas as pd
import numpy as np
import warnings
warnings.filterwarnings("ignore")

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.naive_bayes import MultinomialNB
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from scipy.sparse import hst
from imblearn.over_sampling import SMOTE

import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
import joblib

# =============== SENTIMENT SETUP =================
nltk.download("vader_lexicon", quiet=True)
sia = SentimentIntensityAnalyzer()

# =============== LOAD DATASET =====================
DATA_PATH = r"C:\MyApp\Fake-Review-Backend\Dataset\reviews_final1.csv"
df = pd.read_csv(DATA_PATH, encoding="latin1")
print("Dataset Loaded:", df.shape)

if df.shape[0] > 20000:
    df = df.sample(n=20000, random_state=42).reset_index(drop=True)

# =============== CLEANING & LABELS =================
df["summary"] = df["summary"].fillna("")
df["text"] = df["text"].fillna("")
df["combined_text"] = (df["summary"] + " " + df["text"]).astype(str).str.strip()
df = df[df["combined_text"].str.split().str.len() >= 5].reset_index(drop=True)

df["label"] = df["review_label"].map({"Real": 1, "Fake": 0})
df = df[df["label"].isin([0, 1])].reset_index(drop=True)

# =============== ADD FEATURES =====================
df["sentiment"] = df["combined_text"].apply(lambda x: sia.polarity_scores(str(x))["compound"])
df["review_length"] = df["combined_text"].apply(lambda x: len(str(x).split()))

if {"helpfulnessnumerator", "helpfulnessdenominator"}.issubset(df.columns):
    df["helpfulnessnumerator"] = pd.to_numeric(df["helpfulnessnumerator"], errors="coerce").fillna(0)
    df["helpfulnessdenominator"] = pd.to_numeric(df["helpfulnessdenominator"], errors="coerce").fillna(0)
    df["helpfulness_ratio"] = df.apply(
        lambda r: r["helpfulnessnumerator"] / r["helpfulnessdenominator"]
        if r["helpfulnessdenominator"] != 0 else 0, axis=1
    )
else:
    df["helpfulnessnumerator"] = 0
    df["helpfulnessdenominator"] = 0
    df["helpfulness_ratio"] = 0

df["user_review_count"] = df["userid"].map(df["userid"].value_counts()).fillna(1) if "userid" in df.columns else 1

if "time" in df.columns:
    df["time"] = pd.to_numeric(df["time"], errors="coerce").fillna(0)
    tmin, tmax = df["time"].min(), df["time"].max()
    df["review_time"] = (df["time"] - tmin) / (tmax - tmin) if tmax > tmin else 0
else:
    df["review_time"] = 0

df.fillna(0, inplace=True)

# ================= TF-IDF =====================
tfidf = TfidfVectorizer(max_features=5000, stop_words="english", ngram_range=(1, 2), sublinear_tf=True)
X_text = tfidf.fit_transform(df["combined_text"])

numeric_cols = ["sentiment", "helpfulnessnumerator", "helpfulnessdenominator",
                "helpfulness_ratio", "review_length", "user_review_count", "review_time"]

scaler = StandardScaler()
X_num_scaled = scaler.fit_transform(df[numeric_cols].astype(float).values)

X_full = hstack([X_text, csr_matrix(X_num_scaled)])
y = df["label"].values

# =============== SPLIT & SMOTE =================
X_trainF, X_testF, y_train, y_test = train_test_split(
    X_full, y, test_size=0.2, stratify=y, random_state=42
)

X_train_nb, X_test_nb, y_train_nb, _ = train_test_split(
    X_text, y, test_size=0.2, stratify=y, random_state=42
)

print("\nApplying SMOTE...")
smote = SMOTE(random_state=42)
X_trainF, y_train = smote.fit_resample(X_trainF, y_train)
print("Balanced:", np.bincount(y_train))

# ================= TRAIN MODELS =====================
print("\nTraining SVM...")
svm = LinearSVC(C=1.0, class_weight="balanced", max_iter=6000).fit(X_trainF, y_train)

print("\nTraining Logistic Regression...")
lr = LogisticRegression(max_iter=4000, solver="liblinear", C=2).fit(X_trainF, y_train)

print("\nTraining Random Forest...")
rf = RandomForestClassifier(n_estimators=300, max_depth=40, n_jobs=1, random_state=42).fit(X_trainF, y_train)

print("\nTraining Naive Bayes...")
nb = MultinomialNB(alpha=0.3).fit(X_train_nb, y_train_nb)

print("\nTraining XGBoost...")
xgb = XGBClassifier(
    eval_metric="logloss", n_estimators=350, learning_rate=0.08, max_depth=6,
    subsample=0.9, colsample_bytree=0.9, n_jobs=1, random_state=42
).fit(X_trainF, y_train)

print("\nTraining Voting Ensemble...")
voting = VotingClassifier(
    estimators=[("svm", svm), ("lr", lr), ("rf", rf), ("xgb", xgb)],
    voting="hard", n_jobs=1
).fit(X_trainF, y_train)

models = {
    "SVM": svm,
    "Logistic Regression": lr,
    "Random Forest": rf,
    "Naive Bayes": nb,
    "XGBoost": xgb,
    "Ensemble": voting
}

# ================= EVALUATION =====================
print("\n=========== RESULTS ===========")
results = {}
for name, model in models.items():
    preds = model.predict(X_test_nb if name == "Naive Bayes" else X_testF)
    acc = accuracy_score(y_test, preds)
    results[name] = acc

    print(f"\n{name} Accuracy: {round(acc*100,2)}%")
    print(classification_report(y_test, preds, digits=4))
    print("Confusion Matrix:\n", confusion_matrix(y_test, preds))

best_model_name = max(results, key=results.get)
print("\nBest Model:", best_model_name, "Accuracy:", round(results[best_model_name]*100,2), "%")

# ================= SAVE MODELS =====================
joblib.dump(tfidf, "tfidf_vectorizer.pkl")
joblib.dump(scaler, "numeric_scaler.pkl")
joblib.dump(models[best_model_name], "best_model.pkl")

print("\nSaved: tfidf_vectorizer.pkl | numeric_scaler.pkl | best_model.pkl")
