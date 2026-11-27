export const SKIN_TYPES = [
  {
    value: 'oily',
    label: 'ผิวมัน (Oily skin)',
    short: 'ผิวมัน',
    desc: 'มันเงาบริเวณหน้าผาก จมูก และแก้ม รูขุมขนชัด เกิดสิวอุดตันง่าย'
  },
  {
    value: 'dry',
    label: 'ผิวแห้ง (Dry skin)',
    short: 'ผิวแห้ง',
    desc: 'แห้งตึงหลังล้างหน้า ขาดความชุ่มชื้น หรือมีขุยลอกบางจุด'
  },
  {
    value: 'combination',
    label: 'ผิวผสม (Combination)',
    short: 'ผิวผสม',
    desc: 'มันเฉพาะช่วง T-zone แต่บริเวณข้างแก้มแห้งหรือสมดุลปกติ'
  },
  {
    value: 'sensitive',
    label: 'ผิวบอบบางแพ้ง่าย (Sensitive)',
    short: 'ผิวแพ้ง่าย',
    desc: 'แสบแดงหรือขึ้นผื่นง่ายเมื่อสัมผัสน้ำหอม แอลกอฮอล์ หรือกรดผลัดผิวเข้มข้น'
  },
  {
    value: 'normal',
    label: 'ผิวธรรมดา (Normal skin)',
    short: 'ผิวธรรมดา',
    desc: 'สมดุลน้ำและน้ำมันดี ไม่แห้งตึงและไม่มันเยิ้มระหว่างวัน'
  }
];

export const SKIN_CONCERNS = [
  { value: 'acne', label: 'สิวอุดตันและสิวอักเสบ' },
  { value: 'redness', label: 'รอยแดงและผิวระคายเคือง' },
  { value: 'dark_spots', label: 'จุดด่างดำและรอยสิว' },
  { value: 'pores', label: 'รูขุมขนกว้างและหน้ามัน' },
  { value: 'dehydration', label: 'ผิวขาดน้ำและเกราะผิวอ่อนแอ' },
  { value: 'dullness', label: 'สีผิวหมองคล้ำไม่สม่ำเสมอ' },
  { value: 'wrinkles', label: 'ริ้วรอยแรกเริ่ม' }
];

export const STEP_CATEGORIES = [
  { value: 'cleanser', code: '01', label: 'คลีนเซอร์ล้างหน้า', en: 'Cleanser' },
  { value: 'serum', code: '02', label: 'เซรั่มบำรุงเฉพาะจุด', en: 'Serum' },
  { value: 'moisturizer', code: '03', label: 'มอยส์เจอไรเซอร์', en: 'Moisturizer' },
  { value: 'sunscreen', code: '04', label: 'ครีมกันแดด', en: 'Sunscreen' }
];

export function getSkinTypeLabel(val) {
  const found = SKIN_TYPES.find((s) => s.value === val);
  return found ? found.short : val;
}

export function getConcernLabel(val) {
  const found = SKIN_CONCERNS.find((c) => c.value === val);
  return found ? found.label : val;
}

export function getStepMeta(val) {
  return (
    STEP_CATEGORIES.find((s) => s.value === val) || {
      value: val,
      code: '00',
      label: val,
      en: val
    }
  );
}
