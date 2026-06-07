'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUpload, FiMusic, FiImage, FiCheck } from 'react-icons/fi';
import { beatsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

const genres = ['Trap', 'Drill', 'Boom Bap', 'Funk', 'R&B', 'Afro Beat', 'Pop', 'Reggaeton'];

export default function UploadBeat({ categories = [], onSuccess }) {
  const [form, setForm] = useState({
    title: '', genre: '', bpm: '', key: '', price: '', description: '', tags: '', category_id: '',
  });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioPreview(URL.createObjectURL(file));
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!audioFile) return toast.error('Selecione um arquivo de áudio');
    if (!form.title || !form.genre || !form.bpm || !form.price) {
      return toast.error('Preencha os campos obrigatórios');
    }

    setLoading(true);
    try {
      const data = {
        ...form,
        audio: audioFile,
        cover: coverFile,
      };
      await beatsAPI.create(data);
      toast.success('Beat publicado com sucesso!');
      setForm({ title: '', genre: '', bpm: '', key: '', price: '', description: '', tags: '', category_id: '' });
      setAudioFile(null);
      setCoverFile(null);
      setAudioPreview('');
      setCoverPreview('');
      if (onSuccess) onSuccess();
    } catch (e) {
      console.log('Upload error full:', e);
      console.log('Response:', e.response?.status, e.response?.data);
      const errMsg = e.response?.data?.details || e.response?.data?.error || `Erro ${e.response?.status || 'rede'}: ${e.message}`;
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Nome do Beat *</label>
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field" placeholder="Ex: Midnight Trap" required />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Gênero *</label>
              <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} required
                className="input-field">
                <option value="">Selecione</option>
                {genres.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">BPM *</label>
              <input type="number" value={form.bpm} onChange={(e) => setForm({ ...form, bpm: e.target.value })}
                className="input-field" placeholder="140" min="40" max="300" required />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tom</label>
              <select value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })}
                className="input-field">
                <option value="">Selecione</option>
                {['C', 'Cm', 'D', 'Dm', 'E', 'Em', 'F', 'Fm', 'G', 'Gm', 'A', 'Am', 'B', 'Bm'].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Preço (R$) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field" placeholder="29.99" min="0" step="0.01" required />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Categoria</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="input-field">
              <option value="">Sem categoria</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Tags (separadas por vírgula)</label>
            <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="input-field" placeholder="trap, 808, dark, melodic" />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Descrição</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field" rows="3" placeholder="Descreva o beat..." />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Arquivo de Áudio *</label>
            <div className="border-2 border-dashed border-gray-700 rounded-2xl p-6 text-center hover:border-neon-purple/50 transition-colors cursor-pointer"
              onClick={() => document.getElementById('audio-upload').click()}>
              <input id="audio-upload" type="file" accept=".mp3,.wav,.flac,.ogg" onChange={handleAudioChange} className="hidden" />
              {audioPreview ? (
                <div>
                  <FiMusic className="w-8 h-8 text-neon-purple mx-auto mb-2" />
                  <p className="text-sm text-gray-300">{audioFile?.name}</p>
                  <audio src={audioPreview} controls className="mt-2 w-full h-10 rounded-lg" />
                </div>
              ) : (
                <div>
                  <FiUpload className="w-10 h-10 text-gray-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Clique para selecionar</p>
                  <p className="text-xs text-gray-600 mt-1">MP3, WAV, FLAC (máx 50MB)</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Capa</label>
            <div className="border-2 border-dashed border-gray-700 rounded-2xl p-4 text-center hover:border-neon-purple/50 transition-colors cursor-pointer"
              onClick={() => document.getElementById('cover-upload').click()}>
              <input id="cover-upload" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleCoverChange} className="hidden" />
              {coverPreview ? (
                <div>
                  <img src={coverPreview} alt="" className="w-32 h-32 object-cover rounded-xl mx-auto mb-2" />
                  <p className="text-xs text-gray-400">{coverFile?.name}</p>
                </div>
              ) : (
                <div>
                  <FiImage className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Capa opcional</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg">
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Publicando...
          </span>
        ) : (
          <><FiCheck className="w-5 h-5" /> Publicar Beat</>
        )}
      </button>
    </form>
  );
}
