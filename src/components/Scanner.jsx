import React, { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { Camera, Save, Loader2, ImagePlus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function Scanner({ onAddMedication }) {
  const [image, setImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrText, setOcrText] = useState('');
  const fileInputRef = useRef(null);

  // Form State
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [timesStr, setTimesStr] = useState('09:00, 21:00');
  const [delayToleranceHours, setDelayToleranceHours] = useState('2');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      processImage(file);
    }
  };

  const processImage = async (file) => {
    setIsProcessing(true);
    try {
      const result = await Tesseract.recognize(file, 'tur', {
        logger: m => console.log(m)
      });
      const text = result.data.text;
      setOcrText(text);
      
      // Çok Bilinen İlaçlar Veritabanı (Örneklem)
      const commonMeds = [
        'parol', 'arveles', 'majezik', 'augmentin', 'dolorex', 'tylol', 
        'novalgine', 'aspirin', 'nurofen', 'calpol', 'katarin', 'aferin',
        'cipro', 'kınetıx', 'bricanyl', 'ventolin', 'lansor', 'nexium',
        'vermıdon', 'panadol', 'coraspin', 'atarax', 'minoset', 'brufen'
      ];

      const lowerText = text.toLowerCase();
      let foundMed = '';
      
      // 1. Bilinen ilaç listesinden tara
      for (let med of commonMeds) {
        if (lowerText.includes(med)) {
          foundMed = med.charAt(0).toUpperCase() + med.slice(1);
          break;
        }
      }

      // 2. Dozaj Regex Kontrolü (Örn: Parol 500mg)
      const dosageRegex = /(\d+)\s*(mg|ml|gr|g|tb|tablet|kapsül|şurup|ölçek)/i;
      const dosageMatch = text.match(dosageRegex);

      if (dosageMatch) {
        setDosage(dosageMatch[0]);
        // Eğer bilinen ilaçlardan bulamadıysa, mg'den önceki kelimeyi ilaç adı saymayı dene
        if (!foundMed) {
          const wordsBeforeDosage = text.substring(0, dosageMatch.index).trim().split(/\s+/);
          const possibleMedName = wordsBeforeDosage[wordsBeforeDosage.length - 1];
          if (possibleMedName && possibleMedName.length > 2) {
            foundMed = possibleMedName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ]/g, '');
          }
        }
      } else {
        setDosage('1 Tablet'); // Bulunamazsa varsayılan
      }

      // 3. Sonuçları Forma Yazdır
      if (foundMed) {
        setMedName(foundMed);
      } else {
        // Hiçbir mantığa uymadıysa metindeki en uzun ve mantıklı ilk kelimeyi seç
        const words = text.split(/\s+/).filter(w => w.length > 3 && !w.includes(/[0-9]/));
        if (words.length > 0) {
          setMedName(words[0].substring(0, 15));
        }
      }
      
    } catch (error) {
      console.error("OCR Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = () => {
    if (!medName) return alert('İlaç adı gerekli!');
    
    // Parse times
    const times = timesStr.split(',').map(t => ({ time: t.trim() }));
    
    const newMed = {
      id: uuidv4(),
      name: medName,
      dosage,
      times,
      delayToleranceHours: parseInt(delayToleranceHours) || 2
    };

    onAddMedication(newMed);
    
    // Reset form
    setImage(null);
    setOcrText('');
    setMedName('');
    setDosage('');
    setTimesStr('09:00, 21:00');
    setDelayToleranceHours('2');
    alert('İlaç başarıyla eklendi!');
  };

  return (
    <div className="animate-slide-up pb-8">
      <h2 className="mb-4 text-xl font-bold">Reçete Tara</h2>
      
      <div className="glass-panel mb-6">
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
        />
        
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors text-center"
        >
          {image ? (
            <img 
              src={image} 
              alt="Scanned" 
              style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'contain' }} 
              className="rounded-lg mb-4 shadow-lg" 
            />
          ) : (
            <>
              <Camera size={48} className="text-gray-400 mb-4" />
              <p className="font-semibold mb-2">Fotoğraf Çek veya Yükle</p>
              <p className="text-sm text-gray-400">Reçetenizin fotoğrafını yükleyerek otomatik doldurun</p>
            </>
          )}
        </div>

        {isProcessing && (
          <div className="flex items-center justify-center gap-2 mt-4 text-primary">
            <Loader2 className="animate-spin" /> Yapay Zeka Okuyor...
          </div>
        )}
      </div>

      <div className="glass-panel">
        <h3 className="font-semibold mb-4 border-b border-gray-700 pb-2">İlaç Bilgileri</h3>
        
        <div className="form-group">
          <label className="form-label">İlaç Adı</label>
          <input 
            type="text" 
            className="form-control" 
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            placeholder="Örn: Parol"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Dozaj</label>
          <input 
            type="text" 
            className="form-control" 
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder="Örn: 500mg veya 1 Ölçek"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Kullanım Saatleri (Virgülle ayırın)</label>
          <input 
            type="text" 
            className="form-control" 
            value={timesStr}
            onChange={(e) => setTimesStr(e.target.value)}
            placeholder="09:00, 21:00"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Geç Alınabilme Toleransı (Saat)</label>
          <input 
            type="number" 
            className="form-control" 
            value={delayToleranceHours}
            onChange={(e) => setDelayToleranceHours(e.target.value)}
            placeholder="Örn: 2"
          />
          <small className="text-gray-400 text-xs mt-1 block">
            Eğer "İçmedim" seçilirse sistem bu saat aralığında tekrar hatırlatır.
          </small>
        </div>

        <button onClick={handleSave} className="btn btn-primary mt-4">
          <Save size={20} /> İlacı Kaydet
        </button>
      </div>
    </div>
  );
}
