import re
s=open('src/index.tpl.html',encoding='utf-8').read()
js=open('src/app.js',encoding='utf-8').read()
fb='''<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"></script>'''
logo=open('doc.b64').read().strip()
s=s.replace('__CSS__',open('src/style.css',encoding='utf-8').read()).replace('__FIREBASE__',fb).replace('__JS__',js).replace('__DOC_LOGO__',logo).replace('__APP_LOGO__',open('app.b64').read().strip())
open('index.html','w',encoding='utf-8').write(s);print(len(s))
