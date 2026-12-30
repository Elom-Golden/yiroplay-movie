import glob, json, numpy as np, onnxruntime
from piper import PiperVoice, SynthesisConfig
class V:
    def __init__(s,v): 
        f=glob.glob(f'/tmp/film/v/vits-piper-fr_FR-{v}/*.onnx')[0]; s.p=PiperVoice.load(f); s.sr=s.p.config.sample_rate
    def __call__(s,text,sid=0,length=1.0,noise=.6,w=.75):
        c=SynthesisConfig(speaker_id=sid if s.p.config.num_speakers>1 else None,length_scale=length,noise_scale=noise,noise_w_scale=w)
        return np.concatenate([x.audio_float_array for x in s.p.synthesize(text,syn_config=c)]),s.sr
