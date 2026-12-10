import pandas as pd
import numpy as np 
import sys 

def clean_data(data , required_features) : 
    data = data.copy()
    original_rows = len(data)
    
    data.columns = data.columns.str.strip()
    
    if "Label" in data.columns : 
        labels = data["Label"].astype(str).str.strip()
        has_labels = True
    else :
        labels = None
        has_labels = False
        
    
    # the ignore hna in case there is no col named Label , there won't be any error raised
    data = data.drop(columns=["Label"], errors="ignore").copy()
    
    #check if all the required features exist in the data
    missing_f = [f for f in required_features if f not in data.columns]
    if missing_f : raise ValueError(f"missing required features : {missing_f}")
    
    data=data[required_features].copy()
    
    #if a feature is a text and not numeric like 350 and "350" 
    for col in data.columns : data[col] = pd.to_numeric(data[col] , errors="coerce")
    
    #identify rows that contain missing values
    missing_row = data.isna().any(axis=1)
    
    #identify inf rows
    inf_row = pd.Series( np.isinf(data.to_numpy()).any(axis=1), index = data.index )
    
    #negative flow durations
    #first nverifi ila flow duration exists f cols t3 data then do the verifications of neg
    if "Flow Duration" in data.columns : neg_row = data["Flow Duration"] < 0
    else : neg_row = pd.Series(False , index = data.index)
    
    #combine
    invalid = missing_row | inf_row | neg_row
    
    #and remove all
    cleaned_data = data.loc[~invalid].copy()
    
    if has_labels:
        cleaned_labels = labels.loc[~invalid].copy()
    else:
        cleaned_labels = None
    
    cleaning_report = {
        "original_rows": original_rows,
        "missing_rows": int(missing_row.sum()),
        "infinite_rows": int(inf_row.sum()),
        "negative_duration_rows": int(neg_row.sum()),
        "removed_rows": int(invalid.sum()),
        "valid_rows": len(cleaned_data)
    }
    
    return cleaned_data , cleaned_labels , cleaning_report

