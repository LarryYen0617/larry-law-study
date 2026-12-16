import io,json,re,datetime,urllib.request,unicodedata,pathlib
from pypdf import PdfReader
url='https://www.asia.edu.tw/var/file/0/1000/img/23/calendar115.pdf'
data=urllib.request.urlopen(url,timeout=25).read()
pages=PdfReader(io.BytesIO(data)).pages
out={}
for page,year,month,patterns in [
 (0,2026,12,{'停修申請截止':'停修申請截止','新學期課程預選':'新學期課程預選','第一學期期末考':'期末考','行憲紀念日放假':'行憲紀念日放假','本學期休、退學申請截止':'本學期申請休、退學截止'}),
 (0,2027,1,{'學期成績繳交截止':'學期成績繳交截止','寄發學期成績通知':'寄發學期成績通知','第一學期結束':'第一學期結束'}),
 (1,2027,4,{'第二學期期中考':'期中考'})]:
 text=re.sub(r'\s+','',unicodedata.normalize('NFKC',pages[page].extract_text()))
 for key,term in patterns.items():
  hits=re.findall(r'(?<![\d~～至])(\d{1,2})(?:[~～至-](\d{1,2}))?日'+term,text)
  if len(hits)!=1:continue
  a,b=hits[0]
  if bool(b)!=(key.endswith('考') or key.endswith('預選')):continue
  def date(x):return datetime.date(year,month,int(x)).isoformat()
  if not b or int(a)<=int(b):out[key]=[date(a),date(b) if b else '']
print('AU calendar',out)
if not out:raise ValueError('No dates matched')
pathlib.Path('site/au-calendar.json').write_text(json.dumps(out,ensure_ascii=False))
