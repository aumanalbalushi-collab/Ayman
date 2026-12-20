# يأخذ روابط صفحات الكتب في مكتبة الوزارة ويطبع اسم ملف PDF لكل كتاب
for u in "$@"; do curl -sf -A Mozilla/5.0 "$u" | grep -o 'files/manaheg/[^"]*\.pdf' | head -1 | sed 's#files/manaheg/##;s#\.pdf##'; done
