import json
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import joblib

def main():
    print("Loading dataset...")
    with open('dataset.json', 'r') as f:
        data = json.load(f)
        
    df = pd.DataFrame(data)
    
    print(f"Training on {len(df)} examples...")
    
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2))),
        ('clf', LogisticRegression(random_state=42, class_weight='balanced'))
    ])
    
    pipeline.fit(df['text'], df['violation'])
    
    # Evaluate on training data (just for sanity check on small mock dataset)
    score = pipeline.score(df['text'], df['violation'])
    print(f"Training Accuracy: {score:.2f}")
    
    model_path = 'model.pkl'
    joblib.dump(pipeline, model_path)
    print(f"Model exported to {model_path}")

if __name__ == '__main__':
    main()
