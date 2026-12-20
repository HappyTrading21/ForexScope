"""Dukascopy H1 BID arşivini yeniden indirir. Node.js ve npx gerektirir."""
import shutil, subprocess, tempfile, zipfile
from pathlib import Path
import numpy as np
import pandas as pd

KODLAR = 'eurusd gbpusd audusd nzdusd usdchf usdjpy usdtry usdcad xauusd xagusd lightcmdusd brentcmdusd'.split()
BASLA, BITIR, TARAF = '2021-01-01', '2026-01-01', 'bid'
def temizle(df):
    df.columns=df.columns.str.strip().str.lower()
    cols=['timestamp','open','high','low','close']
    if 'volume' in df.columns:
        df=df.loc[~((pd.to_numeric(df.volume,errors='coerce')==0) & (df.high==df.low))]
    df=df[cols].copy()
    ts=pd.to_numeric(df.timestamp,errors='coerce')
    if ts.notna().any():
        unit='ms' if ts.median()>1e11 else 's'
        df.timestamp=pd.to_datetime(ts,unit=unit,utc=True,errors='coerce')
    else: df.timestamp=pd.to_datetime(df.timestamp,utc=True,errors='coerce')
    for c in cols[1:]: df[c]=pd.to_numeric(df[c],errors='coerce')
    df=df.replace([np.inf,-np.inf],np.nan).dropna().drop_duplicates()
    df=df[~df.timestamp.duplicated(keep=False)]
    ok=(df.high>=df[['open','close']].max(axis=1)) & (df.low<=df[['open','close']].min(axis=1))
    ok &= (df.timestamp>=pd.Timestamp(BASLA,tz='UTC')) & (df.timestamp<pd.Timestamp(BITIR,tz='UTC'))
    return df[ok].sort_values('timestamp').reset_index(drop=True)

def getir(kod,per):
    with tempfile.TemporaryDirectory() as hedef:
        log=subprocess.run([shutil.which("npx"), "-y", "dukascopy-node@1.52.0",'-i',kod,'-from',BASLA,'-to',BITIR,'-t',per,'-p',TARAF,'-f','csv','-v','-dir',hedef,'--retries','2'], check=True, capture_output=True, text=True).stdout
        files=list(Path(hedef).rglob('*.csv'))
        if not files: raise ValueError('CSV bulunamadı. '+log[-180:])
        return pd.concat([pd.read_csv(f) for f in files],ignore_index=True)

def main():
    hedef=Path('ForexScope_03_Veri.zip')
    if hedef.exists():
        raise FileExistsError('Önce var olan ZIP dosyasını başka bir klasöre taşıyın.')
    if not shutil.which('npx'):
        raise RuntimeError('Node.js ve npx gerekli.')
    toplam=0
    with tempfile.TemporaryDirectory() as t:
        gecici=Path(t)/hedef.name
        with zipfile.ZipFile(gecici,'w',zipfile.ZIP_DEFLATED) as z:
            for kod in KODLAR:
                d=temizle(getir(kod,'h1'))
                if d.timestamp.dt.strftime('%Y-%m').nunique()!=60:
                    raise ValueError(kod+' için eksik ay var.')
                print(kod,len(d),flush=True)
                toplam+=len(d)
                z.writestr(kod+'.csv',d.to_csv(index=False))
        shutil.copyfile(gecici,hedef)
    print('Saatlik mum sayısı',toplam,'• Özgün çalışmada 362661')
if __name__=='__main__':
    main()
