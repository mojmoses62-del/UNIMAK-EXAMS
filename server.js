const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');
const app = express();
const db = new Database('exam.db');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({secret: process.env.SESSION_SECRET || 'change-this-secret-before-deployment', resave:false, saveUninitialized:false, cookie:{httpOnly:true, sameSite:'lax'}}));

db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, role TEXT);
CREATE TABLE IF NOT EXISTS exams(id INTEGER PRIMARY KEY, title TEXT, module TEXT, duration INTEGER, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS questions(id INTEGER PRIMARY KEY, exam_id INTEGER, question TEXT, a TEXT, b TEXT, c TEXT, d TEXT, answer TEXT, explanation TEXT);
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, user_id INTEGER, exam_id INTEGER, score INTEGER, total INTEGER, submitted_at TEXT);
`);
const count = db.prepare('SELECT COUNT(*) n FROM users').get().n;
if (!count) {
  db.prepare('INSERT INTO users(username,password,role) VALUES(?,?,?)').run('admin', bcrypt.hashSync('Admin123!',10), 'admin');
  db.prepare('INSERT INTO users(username,password,role) VALUES(?,?,?)').run('student1', bcrypt.hashSync('Student123!',10), 'student');
}
let exam = db.prepare('SELECT id FROM exams LIMIT 1').get();
if (!exam) {
  const id = db.prepare('INSERT INTO exams(title,module,duration,active) VALUES(?,?,?,?)').run('Public Health Year 1 Cell Biology Examination','Cell Biology',60,1).lastInsertRowid;
  const qs = [
    ['Who first observed cells in cork and named them cells?','Robert Hooke','Antonie van Leeuwenhoek','Matthias Schleiden','Rudolf Virchow','A','Hooke described cork compartments in 1665.'],
    ['Which structure controls most activities of a eukaryotic cell?','Ribosome','Nucleus','Golgi apparatus','Lysosome','B','The nucleus contains DNA and regulates cellular activity.'],
    ['The basic structural and functional unit of life is the:','Organ','Tissue','Cell','Organ system','C','Cells are the basic units of living organisms.'],
    ['Which organelle produces most ATP during aerobic respiration?','Mitochondrion','Lysosome','Golgi apparatus','Nucleolus','A','Mitochondria generate much of the cell’s ATP.'],
    ['The cell membrane is mainly made of a:','Cellulose wall','Phospholipid bilayer','DNA layer','Protein crystal','B','The membrane is a phospholipid bilayer with embedded proteins.'],
    ['Movement of water across a selectively permeable membrane is called:','Diffusion','Osmosis','Active transport','Endocytosis','B','Osmosis is water movement across a selectively permeable membrane.'],
    ['Which organelle modifies, sorts, and packages proteins?','Golgi apparatus','Mitochondrion','Cent centriole','Nucleus','A','The Golgi apparatus processes and packages proteins and lipids.'],
    ['Protein synthesis occurs at the:','Ribosome','Lysosome','Vacuole','Cell wall','A','Ribosomes translate messenger RNA into proteins.'],
    ['Which molecule stores hereditary information in most organisms?','ATP','DNA','Glucose','Lipid','B','DNA stores genetic information.'],
    ['Mitosis normally produces:','Four genetically different cells','Two genetically similar daughter cells','One haploid cell','Eight cells','B','Mitosis produces two daughter cells with essentially the same chromosome number.'],
    ['DNA replication occurs during which phase of the cell cycle?','G1 phase','S phase','G2 phase','M phase','B','DNA is synthesized during the S phase.'],
    ['The movement of particles from high to low concentration is:','Diffusion','Active transport','Phagocytosis','Exocytosis','A','Diffusion follows a concentration gradient.'],
    ['Which organelle contains digestive enzymes?','Lysosome','Ribosome','Nucleus','Chloroplast','A','Lysosomes contain enzymes that break down materials.'],
    ['A prokaryotic cell generally lacks a:','Cell membrane','Cytoplasm','Membrane-bound nucleus','Ribosome','C','Prokaryotes do not have a membrane-bound nucleus.'],
    ['Which is a major function of the cell membrane?','Store all DNA','Regulate movement into and out of the cell','Make chromosomes','Produce all cellular energy','B','The membrane controls exchange with the environment.'],
    ['Meiosis is important because it:','Produces identical body cells','Reduces chromosome number in gametes','Repairs every cell','Stops mutation','B','Meiosis halves chromosome number and supports sexual reproduction.'],
    ['Which base is found in RNA but not DNA?','Thymine','Uracil','Guanine','Cytosine','B','RNA uses uracil in place of thymine.'],
    ['The jelly-like material inside the cell membrane is the:','Cytoplasm','Chromatin','Cell wall','Nucleolus','A','Cytoplasm includes cytosol and structures suspended within it.'],
    ['Which structure is prominent in plant cells but absent in animal cells?','Mitochondrion','Cellulose cell wall','Cell membrane','Ribosome','B','Plant cells have a cellulose cell wall.'],
    ['A solution that causes a cell to swell by water entry is usually:','Hypertonic','Hypotonic','Isotonic','Nonpolar','B','A hypotonic surrounding solution drives water into the cell.'],
    ['Which process uses energy to move substances against a concentration gradient?','Simple diffusion','Osmosis','Active transport','Facilitated diffusion','C','Active transport uses energy to move substances against gradients.'],
    ['The nucleolus is mainly involved in producing:','Ribosomal components','Lipids','ATP','Cell membrane','A','The nucleolus makes rRNA and assembles ribosomal subunits.'],
    ['Which cellular process engulfs large particles?','Phagocytosis','Osmosis','Exocytosis','Transcription','A','Phagocytosis is a form of endocytosis that takes in large particles.'],
    ['Transcription is the process of making:','RNA from DNA','DNA from protein','Protein from lipid','ATP from RNA','A','Transcription copies DNA information into RNA.'],
    ['Translation takes place when:','RNA is copied into DNA','Ribosomes use mRNA to assemble proteins','DNA is split into lipids','Cells absorb water','B','Ribosomes read mRNA and assemble amino acids into a protein.'],
    ['Which is an example of a tissue?','Neuron','Blood','Mitochondrion','DNA','B','Blood is a connective tissue.'],
    ['The study of cells is called:','Histology','Cytology','Ecology','Anatomy','B','Cytology is the study of cells.'],
    ['Which microscope uses visible light and lenses?','Light microscope','Electron microscope','MRI scanner','Ultrasound','A','A light microscope uses light and optical lenses.'],
    ['Which organelle is associated with photosynthesis?','Chloroplast','Mitochondrion','Lysosome','Golgi apparatus','A','Chloroplasts contain chlorophyll and carry out photosynthesis.'],
    ['Homeostasis refers to:','Maintaining a relatively stable internal environment','Cell death','DNA mutation','Movement only','A','Homeostasis keeps internal conditions within suitable ranges.']
  ];
  const insert = db.prepare('INSERT INTO questions(exam_id,question,a,b,c,d,answer,explanation) VALUES(?,?,?,?,?,?,?,?)');
  for (const q of qs) insert.run(id,...q);
}
function auth(req,res,next){ if(!req.session.user) return res.status(401).json({error:'Please log in'}); next(); }
function admin(req,res,next){ if(!req.session.user || req.session.user.role!=='admin') return res.status(403).json({error:'Admin access required'}); next(); }
app.post('/api/login',(req,res)=>{const u=db.prepare('SELECT * FROM users WHERE username=?').get(req.body.username); if(!u||!bcrypt.compareSync(req.body.password,u.password)) return res.status(401).json({error:'Invalid login details'}); req.session.user={id:u.id,username:u.username,role:u.role}; res.json(req.session.user);});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get('/api/me',(req,res)=>res.json(req.session.user||null));
app.get('/api/exams',auth,(req,res)=>res.json(db.prepare('SELECT id,title,module,duration FROM exams WHERE active=1').all()));
app.get('/api/exams/:id/questions',auth,(req,res)=>res.json(db.prepare('SELECT id,question,a,b,c,d FROM questions WHERE exam_id=?').all(req.params.id)));
app.post('/api/exams/:id/submit',auth,(req,res)=>{const qs=db.prepare('SELECT id,answer FROM questions WHERE exam_id=?').all(req.params.id); let score=0; for(const q of qs) if(req.body.answers?.[q.id]===q.answer) score++; db.prepare('INSERT INTO attempts(user_id,exam_id,score,total,submitted_at) VALUES(?,?,?,?,?)').run(req.session.user.id,req.params.id,score,qs.length,new Date().toISOString()); res.json({score,total:qs.length,percentage:Math.round(score/qs.length*100)});});
app.get('/api/admin/results',admin,(req,res)=>res.json(db.prepare('SELECT users.username,exams.title,attempts.score,attempts.total,round(attempts.score*100.0/attempts.total) percentage,attempts.submitted_at FROM attempts JOIN users ON users.id=attempts.user_id JOIN exams ON exams.id=attempts.exam_id ORDER BY attempts.submitted_at DESC').all()));
app.post('/api/admin/questions',admin,(req,res)=>{const q=req.body; db.prepare('INSERT INTO questions(exam_id,question,a,b,c,d,answer,explanation) VALUES(?,?,?,?,?,?,?,?)').run(q.exam_id,q.question,q.a,q.b,q.c,q.d,q.answer,q.explanation||''); res.json({ok:true});});
app.listen(process.env.PORT||3000,()=>console.log('Exam portal running on port '+(process.env.PORT||3000)));