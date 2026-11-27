import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  COSMETIC_CATEGORIES,
  formatDisplayDate,
  MAKEUP_CATEGORIES,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import {
  CosmeticCategory,
  CosmeticProduct,
  LehengaCategory,
  LehengaItem,
  MakeupCategory,
  MakeupPackage,
  PriceInquiry,
  ProductVisualType,
} from '../types';
import { compressImageFile } from '../utils/imageUpload';
import { ROYAL_EASE } from './MotionPrimitives';

export type EditableCatalogItem =
  | { kind: 'makeup'; item: MakeupPackage }
  | { kind: 'lehenga'; item: LehengaItem }
  | { kind: 'cosmetic'; item: CosmeticProduct };

export function ItemImagePicker({
  imageUrl,
  onChange,
  label = 'Item Photo (Visible to Customers)',
}: {
  imageUrl: string;
  onChange: (nextUrl: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="bg-[#FAF8F6] border border-[#E7DFD8] rounded-md p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#121215] inline-flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#BE185D]" />
          <span>{label}</span>
        </span>
        {imageUrl && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] font-medium text-[#9D174D] hover:underline"
          >
            Remove Photo
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-20 h-20 rounded-md overflow-hidden border border-[#DDD4CC] bg-white shrink-0 flex items-center justify-center">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Item preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-[#C2B7AF]" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md transition-colors disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Optimizing Photo...' : 'Upload from Gallery / Device'}</span>
            </button>
            <span className="text-[11px] text-[#786E68]">or paste an image link below</span>
          </div>

          <input
            type="url"
            value={imageUrl.startsWith('data:') ? '' : imageUrl}
            onChange={(e) => {
              setError(null);
              onChange(e.target.value.trim());
            }}
            placeholder={
              imageUrl.startsWith('data:')
                ? 'Uploaded photo attached (paste a URL here to replace)'
                : 'https://example.com/photo.jpg'
            }
            className="w-full px-3 py-1.5 text-xs bg-white border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
          />
          {error && <p className="text-[11px] text-[#9D174D]">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function PriceInquiriesSection() {
  const { priceInquiries, updatePriceInquiry, deletePriceInquiry, studioSettings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return priceInquiries.filter((inq) => {
      if (statusFilter !== 'All' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.inquiryId.toLowerCase().includes(q) ||
        inq.customerName.toLowerCase().includes(q) ||
        inq.customerPhone.includes(q) ||
        inq.itemName.toLowerCase().includes(q) ||
        inq.itemCategory.toLowerCase().includes(q)
      );
    });
  }, [priceInquiries, search, statusFilter]);

  const counts = useMemo(
    () => ({
      total: priceInquiries.length,
      newCount: priceInquiries.filter((i) => i.status === 'New').length,
      contacted: priceInquiries.filter((i) => i.status === 'Contacted').length,
      quoted: priceInquiries.filter((i) => i.status === 'Quoted').length,
    }),
    [priceInquiries]
  );

  const buildWhatsAppLink = (inq: PriceInquiry) => {
    const digits = inq.customerPhone.replace(/\D/g, '');
    const waNumber = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${inq.customerName}, thank you for contacting ${studioSettings.brandName}! Regarding your price request for "${inq.itemName}" (${inq.inquiryId}), we would love to share our exclusive quote & availability with you.`
    );
    return `https://wa.me/${waNumber}?text=${msg}`;
  };

  const handleSaveNote = (inq: PriceInquiry) => {
    const draft = noteDrafts[inq.inquiryId] ?? inq.adminNote ?? '';
    updatePriceInquiry(inq.inquiryId, { adminNote: draft });
    setSavedId(inq.inquiryId);
    window.setTimeout(() => {
      setSavedId((prev) => (prev === inq.inquiryId ? null : prev));
    }, 1800);
  };

  return (
    <motion.div
      key="adm-inquiries"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: ROYAL_EASE }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#121215]">
            Customer Price Requests ({counts.total})
          </h1>
          <p className="text-xs text-[#6B625D] mt-1">
            When “Hide Prices” mode is active, customer inquiries arrive here live so you can call
            or WhatsApp them directly with personalized quotes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-md bg-[#FDF2F8] border border-[#FBCFE8] text-[#9D174D] font-semibold tabular-nums">
            New: {counts.newCount}
          </span>
          <span className="px-3 py-1.5 rounded-md bg-white border border-[#E7DFD8] text-[#574F4B] tabular-nums">
            Contacted: {counts.contacted}
          </span>
          <span className="px-3 py-1.5 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] tabular-nums">
            Quoted: {counts.quoted}
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E7DFD8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, phone, item or inquiry ID..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'New', 'Contacted', 'Quoted', 'Closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#121215] text-white border-[#121215]'
                  : 'bg-[#FAF8F6] text-[#574F4B] border-[#DDD4CC] hover:border-[#BE185D]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Inquiry Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7DFD8] p-10 text-center space-y-2">
          <PhoneCall className="w-8 h-8 text-[#BE185D] mx-auto opacity-70" />
          <p className="font-serif text-xl font-semibold text-[#121215]">
            No price requests match this filter
          </p>
          <p className="text-xs text-[#6B625D] max-w-md mx-auto">
            Turn on “Hide Prices / Request for Price Mode” from Overview or Settings to collect
            customer phone numbers and quote inquiries automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((inq) => {
            const noteVal = noteDrafts[inq.inquiryId] ?? inq.adminNote ?? '';
            const statusColor =
              inq.status === 'New'
                ? 'bg-[#FDF2F8] border-[#FBCFE8] text-[#9D174D]'
                : inq.status === 'Quoted'
                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                  : inq.status === 'Contacted'
                    ? 'bg-[#FEFCE8] border-[#FDE68A] text-[#92400E]'
                    : 'bg-[#F3F4F6] border-[#E5E7EB] text-[#4B5563]';

            return (
              <div
                key={inq.inquiryId}
                className="bg-white border border-[#E7DFD8] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {inq.itemImageUrl ? (
                        <img
                          src={inq.itemImageUrl}
                          alt={inq.itemName}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-md object-cover border border-[#E7DFD8] shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-md bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-center shrink-0">
                          <PhoneCall className="w-5 h-5 text-[#BE185D]" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#786E68] tabular-nums">
                            {inq.inquiryId}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#BE185D]">
                            {inq.itemType} · {inq.itemCategory}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-[#121215] truncate">
                          {inq.itemName}
                        </h3>
                      </div>
                    </div>

                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updatePriceInquiry(inq.inquiryId, {
                          status: e.target.value as PriceInquiry['status'],
                        })
                      }
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border shrink-0 ${statusColor}`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  {/* Customer Contact Block */}
                  <div className="bg-[#FAF8F6] border border-[#EFE8E2] rounded-md p-3.5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-[#121215] text-sm">{inq.customerName}</p>
                      <span className="text-[11px] text-[#786E68] tabular-nums">
                        {new Date(inq.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#574F4B]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#121215] tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-[#BE185D]" />
                        {inq.customerPhone}
                      </span>
                      {inq.customerEmail && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#8C817A]" />
                          {inq.customerEmail}
                        </span>
                      )}
                      {inq.eventDate && (
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#B88A32]" />
                          Event: {formatDisplayDate(inq.eventDate)}
                        </span>
                      )}
                    </div>

                    {inq.notes && (
                      <p className="text-xs text-[#423B38] pt-1.5 border-t border-[#EAE2DC]">
                        <span className="font-medium text-[#121215]">Customer Note:</span>{' '}
                        {inq.notes}
                      </p>
                    )}
                  </div>

                  {/* Admin Internal Note */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [inq.inquiryId]: e.target.value }))
                      }
                      placeholder="Add internal follow-up note / quoted rate..."
                      className="flex-1 px-3 py-1.5 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNote(inq)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#121215] border border-[#DDD4CC] hover:border-[#BE185D] rounded-md shrink-0"
                    >
                      <Check className="w-3.5 h-3.5 text-[#166534]" />
                      <span>{savedId === inq.inquiryId ? 'Saved' : 'Save Note'}</span>
                    </button>
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EFE8E2]">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${inq.customerPhone.replace(/\s+/g, '')}`}
                      onClick={() => {
                        if (inq.status === 'New') {
                          updatePriceInquiry(inq.inquiryId, { status: 'Contacted' });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Now</span>
                    </a>
                    <a
                      href={buildWhatsAppLink(inq)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (inq.status === 'New') {
                          updatePriceInquiry(inq.inquiryId, { status: 'Contacted' });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-md transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Quote</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => deletePriceInquiry(inq.inquiryId)}
                    aria-label={`Delete inquiry ${inq.inquiryId}`}
                    className="p-2 text-[#8C817A] hover:text-[#BE185D] rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export function EditCatalogItemModal({
  target,
  onClose,
}: {
  target: EditableCatalogItem | null;
  onClose: () => void;
}) {
  const { updateMakeupPackage, updateLehenga, updateCosmeticProduct } = useStore();

  // Makeup draft
  const [mName, setMName] = useState('');
  const [mCat, setMCat] = useState<MakeupCategory>('Bridal Makeup');
  const [mPrice, setMPrice] = useState('15000');
  const [mDuration, setMDuration] = useState('');
  const [mVenue, setMVenue] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mServices, setMServices] = useState('');
  const [mPalette, setMPalette] = useState<MakeupPackage['visualPalette']>('crimson');
  const [mFeatured, setMFeatured] = useState(false);
  const [mImageUrl, setMImageUrl] = useState('');

  // Lehenga draft
  const [lName, setLName] = useState('');
  const [lCat, setLCat] = useState<LehengaCategory>('Bridal');
  const [lFabric, setLFabric] = useState('');
  const [lEmbroidery, setLEmbroidery] = useState('');
  const [lRent, setLRent] = useState('10000');
  const [lExtraDay, setLExtraDay] = useState('2000');
  const [lBuy, setLBuy] = useState('65000');
  const [lDeposit, setLDeposit] = useState('3500');
  const [lAvail, setLAvail] = useState<LehengaItem['availabilityStatus']>('Available');
  const [lDesc, setLDesc] = useState('');
  const [lFeatured, setLFeatured] = useState(true);
  const [lImageUrl, setLImageUrl] = useState('');

  // Cosmetic draft
  const [cName, setCName] = useState('');
  const [cBrand, setCBrand] = useState('');
  const [cCat, setCCat] = useState<CosmeticCategory>('Lipsticks');
  const [cPrice, setCPrice] = useState('999');
  const [cMrp, setCMrp] = useState('1299');
  const [cVolume, setCVolume] = useState('');
  const [cShade, setCShade] = useState('');
  const [cVisual, setCVisual] = useState<ProductVisualType>('lipstick');
  const [cDesc, setCDesc] = useState('');
  const [cInStock, setCInStock] = useState(true);
  const [cBestSeller, setCBestSeller] = useState(false);
  const [cImageUrl, setCImageUrl] = useState('');

  useEffect(() => {
    if (!target) return;
    if (target.kind === 'makeup') {
      const p = target.item;
      setMName(p.name);
      setMCat(p.category);
      setMPrice(String(p.price));
      setMDuration(p.duration);
      setMVenue(p.venueSupport);
      setMDesc(p.description);
      setMServices(p.includedServices.join(', '));
      setMPalette(p.visualPalette);
      setMFeatured(Boolean(p.featured));
      setMImageUrl(p.imageUrl ?? '');
    } else if (target.kind === 'lehenga') {
      const l = target.item;
      setLName(l.name);
      setLCat(l.category);
      setLFabric(l.fabric);
      setLEmbroidery(l.embroidery);
      setLRent(String(l.rentalPrice));
      setLExtraDay(String(l.extraDayPrice));
      setLBuy(String(l.purchasePrice));
      setLDeposit(String(l.securityDeposit));
      setLAvail(l.availabilityStatus);
      setLDesc(l.description);
      setLFeatured(Boolean(l.featured));
      setLImageUrl(l.imageUrl ?? '');
    } else {
      const c = target.item;
      setCName(c.name);
      setCBrand(c.brand);
      setCCat(c.category);
      setCPrice(String(c.price));
      setCMrp(String(c.mrp));
      setCVolume(c.volume);
      setCShade(c.shadeOrNote);
      setCVisual(c.visualType);
      setCDesc(c.description);
      setCInStock(c.inStock);
      setCBestSeller(Boolean(c.bestSeller));
      setCImageUrl(c.imageUrl ?? '');
    }
  }, [target]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;

    if (target.kind === 'makeup') {
      updateMakeupPackage(target.item.id, {
        name: mName.trim() || target.item.name,
        category: mCat,
        price: Math.max(500, Number(mPrice) || target.item.price),
        duration: mDuration.trim() || target.item.duration,
        venueSupport: mVenue.trim() || target.item.venueSupport,
        description: mDesc.trim() || target.item.description,
        includedServices: mServices
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        visualPalette: mPalette,
        featured: mFeatured,
        imageUrl: mImageUrl.trim(),
      });
    } else if (target.kind === 'lehenga') {
      updateLehenga(target.item.id, {
        name: lName.trim() || target.item.name,
        category: lCat,
        fabric: lFabric.trim() || target.item.fabric,
        embroidery: lEmbroidery.trim() || target.item.embroidery,
        rentalPrice: Math.max(1000, Number(lRent) || target.item.rentalPrice),
        extraDayPrice: Math.max(500, Number(lExtraDay) || target.item.extraDayPrice),
        purchasePrice: Math.max(5000, Number(lBuy) || target.item.purchasePrice),
        securityDeposit: Math.max(0, Number(lDeposit) || 0),
        availabilityStatus: lAvail,
        description: lDesc.trim() || target.item.description,
        featured: lFeatured,
        imageUrl: lImageUrl.trim(),
      });
    } else {
      const nextPrice = Math.max(99, Number(cPrice) || target.item.price);
      const nextMrp = Math.max(nextPrice, Number(cMrp) || nextPrice);
      updateCosmeticProduct(target.item.id, {
        name: cName.trim() || target.item.name,
        brand: cBrand.trim() || target.item.brand,
        category: cCat,
        price: nextPrice,
        mrp: nextMrp,
        volume: cVolume.trim() || target.item.volume,
        shadeOrNote: cShade.trim() || target.item.shadeOrNote,
        visualType: cVisual,
        description: cDesc.trim() || target.item.description,
        inStock: cInStock,
        bestSeller: cBestSeller,
        imageUrl: cImageUrl.trim(),
      });
    }

    onClose();
  };

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.25, ease: ROYAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E7DFD8] shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-[#EFE8E2] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#BE185D]">
                  Edit{' '}
                  {target.kind === 'makeup'
                    ? 'Makeup Package'
                    : target.kind === 'lehenga'
                      ? 'Couture Lehenga'
                      : 'Cosmetics Product'}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                  {target.item.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close edit modal"
                className="p-2 text-[#6B625D] hover:text-[#121215] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {target.kind === 'makeup' && (
                <>
                  <ItemImagePicker
                    imageUrl={mImageUrl}
                    onChange={setMImageUrl}
                    label="Package Photo (Shown to Customers)"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Package Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={mName}
                        onChange={(e) => setMName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Category
                      </label>
                      <select
                        value={mCat}
                        onChange={(e) => setMCat(e.target.value as MakeupCategory)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        {MAKEUP_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        min={500}
                        required
                        value={mPrice}
                        onChange={(e) => setMPrice(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={mDuration}
                        onChange={(e) => setMDuration(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Venue Support
                      </label>
                      <input
                        type="text"
                        value={mVenue}
                        onChange={(e) => setMVenue(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Fallback Visual Palette
                      </label>
                      <select
                        value={mPalette}
                        onChange={(e) =>
                          setMPalette(e.target.value as MakeupPackage['visualPalette'])
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        <option value="crimson">Royal Crimson</option>
                        <option value="rose">Royal Rose</option>
                        <option value="champagne">Champagne Gold</option>
                        <option value="blush">Soft Blush</option>
                        <option value="onyx">Velvet Onyx</option>
                        <option value="marigold">Sunlit Haldi</option>
                        <option value="emerald">Emerald Mehndi</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121215] pb-2">
                        <input
                          type="checkbox"
                          checked={mFeatured}
                          onChange={(e) => setMFeatured(e.target.checked)}
                        />
                        <span>Feature on Home Page</span>
                      </label>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={mDesc}
                        onChange={(e) => setMDesc(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Included Services (comma separated)
                      </label>
                      <input
                        type="text"
                        value={mServices}
                        onChange={(e) => setMServices(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                  </div>
                </>
              )}

              {target.kind === 'lehenga' && (
                <>
                  <ItemImagePicker
                    imageUrl={lImageUrl}
                    onChange={setLImageUrl}
                    label="Lehenga Photo (Shown to Customers)"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Lehenga Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={lName}
                        onChange={(e) => setLName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Category
                      </label>
                      <select
                        value={lCat}
                        onChange={(e) => setLCat(e.target.value as LehengaCategory)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        <option value="Bridal">Bridal</option>
                        <option value="Engagement">Engagement</option>
                        <option value="Reception">Reception</option>
                        <option value="Haldi & Mehndi">Haldi &amp; Mehndi</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Availability
                      </label>
                      <select
                        value={lAvail}
                        onChange={(e) =>
                          setLAvail(e.target.value as LehengaItem['availabilityStatus'])
                        }
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        <option value="Available">Available</option>
                        <option value="Limited Dates">Limited Dates</option>
                        <option value="Made to Order">Made to Order</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Fabric
                      </label>
                      <input
                        type="text"
                        value={lFabric}
                        onChange={(e) => setLFabric(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Embroidery
                      </label>
                      <input
                        type="text"
                        value={lEmbroidery}
                        onChange={(e) => setLEmbroidery(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        3-Day Rent (INR)
                      </label>
                      <input
                        type="number"
                        min={1000}
                        value={lRent}
                        onChange={(e) => setLRent(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Extra Day Rent (INR)
                      </label>
                      <input
                        type="number"
                        min={500}
                        value={lExtraDay}
                        onChange={(e) => setLExtraDay(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Purchase Price (INR)
                      </label>
                      <input
                        type="number"
                        min={5000}
                        value={lBuy}
                        onChange={(e) => setLBuy(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Security Deposit (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={lDeposit}
                        onChange={(e) => setLDeposit(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={lDesc}
                        onChange={(e) => setLDesc(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121215]">
                        <input
                          type="checkbox"
                          checked={lFeatured}
                          onChange={(e) => setLFeatured(e.target.checked)}
                        />
                        <span>Feature in Home Couture Showcase</span>
                      </label>
                    </div>
                  </div>
                </>
              )}

              {target.kind === 'cosmetic' && (
                <>
                  <ItemImagePicker
                    imageUrl={cImageUrl}
                    onChange={setCImageUrl}
                    label="Product Photo (Shown to Customers)"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={cName}
                        onChange={(e) => setCName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={cBrand}
                        onChange={(e) => setCBrand(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Category
                      </label>
                      <select
                        value={cCat}
                        onChange={(e) => setCCat(e.target.value as CosmeticCategory)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        {COSMETIC_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Selling Price (INR)
                      </label>
                      <input
                        type="number"
                        min={99}
                        value={cPrice}
                        onChange={(e) => setCPrice(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        MRP (INR)
                      </label>
                      <input
                        type="number"
                        min={99}
                        value={cMrp}
                        onChange={(e) => setCMrp(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Volume / Size
                      </label>
                      <input
                        type="text"
                        value={cVolume}
                        onChange={(e) => setCVolume(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Shade / Note
                      </label>
                      <input
                        type="text"
                        value={cShade}
                        onChange={(e) => setCShade(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Fallback Visual Type
                      </label>
                      <select
                        value={cVisual}
                        onChange={(e) => setCVisual(e.target.value as ProductVisualType)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        <option value="lipstick">Lipstick</option>
                        <option value="foundation">Foundation</option>
                        <option value="kajal">Kajal / Liner</option>
                        <option value="serum">Serum / Mist</option>
                        <option value="facewash">Face Wash</option>
                        <option value="moisturizer">Moisturizer</option>
                        <option value="palette">Eye Palette</option>
                        <option value="brushes">Brush Set</option>
                      </select>
                    </div>
                    <div className="flex items-end gap-5 pb-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121215]">
                        <input
                          type="checkbox"
                          checked={cInStock}
                          onChange={(e) => setCInStock(e.target.checked)}
                        />
                        <span>In Stock</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121215]">
                        <input
                          type="checkbox"
                          checked={cBestSeller}
                          onChange={(e) => setCBestSeller(e.target.checked)}
                        />
                        <span>Best Seller</span>
                      </label>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#121215] mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={cDesc}
                        onChange={(e) => setCDesc(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="pt-4 border-t border-[#EFE8E2] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-[#574F4B] border border-[#DDD4CC] hover:border-[#121215] rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="royal-sheen inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes Live</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
