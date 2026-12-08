const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../SyncOpps_Tally_Processor_v1.7.gs'),'utf8');
const parser=new Function(src+'\nreturn syncOppsParseOwners_;')();
const tests=[
  [
    "comma",
    "Example Writer, 100%, ASCAP, 369123456",
    "Writer",
    100,
    1,
    0,
    "ASCAP",
    "369123456"
  ],
  [
    "pipe",
    "Example Writer | 100 | ASCAP | IPI 369123456",
    "Writer",
    100,
    1,
    0,
    "ASCAP",
    "369123456"
  ],
  [
    "pipe publisher",
    "Example Publisher (self-published) | 100 | ASCAP | Example Contact, contact@example.invalid",
    "Publisher",
    100,
    1,
    0,
    "ASCAP",
    ""
  ],
  [
    "pipe master",
    "Example Owner | 100 | Example Administrator | contact@example.invalid",
    "Master",
    100,
    1,
    0,
    "Example Administrator",
    "contact@example.invalid"
  ],
  [
    "parenthetical",
    "Example Writer (100%)",
    "Writer",
    100,
    1,
    0,
    "",
    ""
  ],
  [
    "inline",
    "Example Owner 100%",
    "Master",
    100,
    1,
    0
  ],
  [
    "decimal shares",
    "Writer One | 12.5% | BMI | 012345678\nWriter Two | 87.5% | ASCAP | 123456789",
    "Writer",
    100,
    2,
    0
  ],
  [
    "legacy separated",
    "Writer One, 50%, BMI, 552147 | Writer Two, 50%, BMI, 552146",
    "Writer",
    100,
    2,
    0
  ],
  [
    "semicolon",
    "Writer One, 40%; Writer Two, 60%",
    "Writer",
    100,
    2,
    0
  ],
  [
    "leading zeros",
    "Example Writer | 100% | BMI | 00245326283",
    "Writer",
    100,
    1,
    0,
    "BMI",
    "00245326283"
  ],
  [
    "combined PRO IPI",
    "Example Writer | 100% | PRS 740073571 | Unpublished",
    "Writer",
    100,
    1,
    0,
    "PRS",
    "740073571"
  ],
  [
    "missing percent",
    "Example Owner | All Rights",
    "Master",
    0,
    0,
    1
  ],
  [
    "negative",
    "Example Owner, -5%",
    "Master",
    0,
    0,
    1
  ],
  [
    "over 100",
    "Example Owner, 105%",
    "Master",
    0,
    0,
    1
  ],
  [
    "multiple percent",
    "Example Writer, 50%, 50%",
    "Writer",
    0,
    0,
    1
  ],
  [
    "ambiguous bare number",
    "Example Writer | 50 | 50 | ASCAP",
    "Writer",
    0,
    0,
    1
  ],
  [
    "incomplete total",
    "Example Writer, 70, STIM, 047926453",
    "Writer",
    70,
    1,
    0,
    "STIM",
    "047926453"
  ],
  [
    "duplicate owner",
    "Same Writer, 50%\nSame Writer, 50%",
    "Writer",
    100,
    2,
    1
  ],
  [
    "partial record",
    "Writer One, 50%\nWriter Two",
    "Writer",
    50,
    1,
    1
  ],
  [
    "missing owner",
    "100%, BMI",
    "Writer",
    0,
    0,
    1
  ],
  [
    "empty",
    "",
    "Master",
    0,
    0,
    1
  ],
  [
    "metadata not split",
    "Example Publisher, 100%, 52147",
    "Publisher",
    100,
    1,
    0,
    "",
    "52147"
  ],
  [
    "conflicting IPI",
    "Example Writer, 100%, PRS 123456789, 987654321",
    "Writer",
    0,
    0,
    1
  ],
  [
    "raw prose",
    "I control all the rights",
    "Master",
    0,
    0,
    1
  ]
];
((fn,ts)=>{for(const [label,raw,kind,total,count,hasIssue,e0,e1] of ts){const r=fn(raw,kind),sum=Math.round(r.rows.reduce((a,x)=>a+x.pct,0)*1000)/1000;if(sum!==total||r.rows.length!==count||Number(r.issues.length>0)!==hasIssue||(e0!==undefined&&r.rows[0].extra[0]!==e0)||(e1!==undefined&&r.rows[0].extra[1]!==e1))throw Error(label+": "+JSON.stringify(r));}})(parser,tests);
console.log(tests.length+' ownership parsing regression cases passed');
