lines=open("content/ch3.py",encoding="utf8",newline="").read().split("\n")
out=[];i=0
while i<len(lines):
    l=lines[i]
    if ('wide_figure(uml("seq-contact")' in l or 'wide_figure(uml("seq-composeur")' in l) and lines[i+1].strip().startswith("R.p("):
        nxt=lines[i+1].strip()
        txt=nxt[len("R.p("):-1]
        out.append(l.rstrip("\r").rstrip(")")+", after=["+txt+"])"+("\r" if l.endswith("\r") else ""))
        i+=2; continue
    out.append(l); i+=1
open("content/ch3.py","w",encoding="utf8",newline="").write("\n".join(out))
