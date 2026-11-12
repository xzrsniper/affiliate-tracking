import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import api from '../config/api.js';
import { saveAdminSession, setAuthToken, setUser, getUser } from '../utils/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CONTENT_FIELDS_BY_PAGE } from '../config/siteContentFields.js';
import { useSiteTextEdit } from '../context/SiteTextEditContext.jsx';
import {
  Search,
  Ban,
  Eye,
  X,
  Check,
  AlertCircle,
  FileText,
  Users,
  UserCheck,
  Link as LinkIcon,
  Plus,
  Trash2,
  Upload,
  Loader2,
  Handshake,
  Share2,
  Copy,
  ExternalLink
} from 'lucide-react';
import AffiliatesTab from '../components/admin/AffiliatesTab.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

const contentFieldId = (section, key) => `${section}.${key}`;

function initialAdminTab() {
  try {
    return getUser()?.role === 'admin' ? 'affiliates' : 'users';
  } catch {
    return 'users';
  }
}

export default function Admin() {
  const { t, i18n } = useTranslation();
  const isUk = (i18n.language || '').startsWith('uk');
  const { login, user: currentUser } = useAuth();
  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isPlatformAdmin = currentUser?.role === 'admin';
  const navigate = useNavigate();
  const { startEdit } = useSiteTextEdit();
  const [siteTextModalOpen, setSiteTextModalOpen] = useState(false);
  const [siteTextTargetPage, setSiteTextTargetPage] = useState('home');
  const [contentPage, setContentPage] = useState('home');
  const currentContentFields = CONTENT_FIELDS_BY_PAGE[contentPage] || [];
  const getDefaultContentValue = (section, key) => {
    const map = {
      'seo.title': 'LehkoTrack - Affiliate Tracking Platform',
      'seo.description': t('home.heroSubline2'),
      'nav.features': t('home.navFeatures'),
      'nav.pricing': t('home.navPricing'),
      'nav.guide': t('home.navGuide'),
      'nav.support': t('home.navSupport'),
      'nav.sign_in': t('home.signIn'),
      'nav.start_free': t('home.startFree'),
      'hero.badge': t('home.newVersionLive'),
      'hero.headline_before': t('home.heroHeadlineBefore1'),
      'hero.headline_highlight_1': t('home.heroHeadlineHighlight1'),
      'hero.headline_mid': t('home.heroHeadlineMid'),
      'hero.headline_highlight_2': t('home.heroHeadlineHighlight2'),
      'hero.headline_end': t('home.heroHeadlineEnd'),
      'hero.subline': t('home.heroSubline'),
      'hero.subline2': t('home.heroSubline2'),
      'hero.cta_text': t('home.heroCta'),
      'hero.watch_demo': t('home.watchDemo'),
      'hero.note': t('home.heroNote'),
      'budget.item1': t('home.budget1'),
      'budget.item2': t('home.budget2'),
      'budget.item3': t('home.budget3'),
      'budget.item4': t('home.budget4'),
      'budget.item5': t('home.budget5'),
      'features.title': t('home.featuresSectionTitle'),
      'features.subtitle': t('home.featuresSectionSubtitle'),
      'money.title': t('home.moneyFromTitle'),
      'money.description': t('home.moneyFromDesc'),
      'money.bullet1': t('home.moneyFromBullet1'),
      'money.bullet2': t('home.moneyFromBullet2'),
      'money.bullet3': t('home.moneyFromBullet3'),
      'integration.title': t('home.integration5minTitle'),
      'integration.description': t('home.integration5minDesc'),
      'integration.bullet1': t('home.integrationBullet1'),
      'integration.bullet2': t('home.integrationBullet2'),
      'integration.bullet3': t('home.integrationBullet3'),
      'why.title': t('home.whyTitle'),
      'why.subtitle': t('home.whySubtitle'),
      'why.item1': t('home.benefit1'),
      'why.item2': t('home.benefit2'),
      'why.item3': t('home.benefit3'),
      'why.item4': t('home.benefit4'),
      'why.item5': t('home.benefit5'),
      'why.item6': t('home.benefit6'),
      'pricing.title': t('home.pricingTitle'),
      'faq.title': t('common.faq'),
      'faq.help_title': t('home.faqHelpTitle'),
      'faq.help_description': t('home.faqHelpDesc'),
      'faq.help_button': t('home.faqHelpBtn'),
      'bottom_cta.start_free': t('home.startFree'),
      'bottom_cta.talk_to_us': t('home.talkToUs'),
      'footer.features': t('home.navFeatures'),
      'footer.pricing': t('home.navPricing'),
      'footer.support': t('home.navSupport'),
      'cta.title': t('home.readyScale'),
      'cta.description': t('home.register30secCardless'),

      'budget.title': t('home.budgetTitle'),
      'highlight.value_prop': t('home.valueProp'),
      'demo.title': t('home.campaignOverview'),
      'demo.live_badge': t('home.live'),
      'demo.m_clicks_label': t('home.clicks'),
      'demo.m_conv_label': t('home.conversions'),
      'demo.m_rev_label': t('home.revenue'),
      'demo.m_clicks_val': '4,821',
      'demo.m_conv_val': '312',
      'demo.m_rev_val': '$2,140',
      'demo.m_clicks_delta': '+18.4%',
      'demo.m_conv_delta': '+7.2%',
      'demo.m_rev_delta': '+23.1%',
      'demo.src1_name': t('home.googleAds'),
      'demo.src1_val': '2,344',
      'demo.src2_name': t('home.facebook'),
      'demo.src2_val': '1,590',
      'demo.src3_name': t('home.telegram'),
      'demo.src3_val': '744',
      'channels.r1_name': t('home.googleAds'),
      'channels.r1_pct': '85%',
      'channels.r1_money': '$1,240',
      'channels.r2_name': t('home.facebook'),
      'channels.r2_pct': '60%',
      'channels.r2_money': '$890',
      'channels.r3_name': t('home.telegram'),
      'channels.r3_pct': '40%',
      'channels.r3_money': '$580',
      'channels.r4_name': t('home.emailChannel'),
      'channels.r4_pct': '25%',
      'channels.r4_money': '$340',
      'why_stats.card1_value': '100+',
      'why_stats.card1_label': t('home.statAccuracy'),
      'why_stats.card2_value': t('home.statSetupValue'),
      'why_stats.card2_label': t('home.statSetup'),
      'why_stats.card3_value': '24/7',
      'why_stats.card3_label': t('home.statMonitoring'),
      'faq.q1': t('home.faqQ1'),
      'faq.a1': t('home.faqA1'),
      'faq.q2': t('home.faqQ2'),
      'faq.a2': t('home.faqA2'),
      'faq.q3': t('home.faqQ3'),
      'faq.a3': t('home.faqA3'),
      'faq.q4': t('home.faqQ4'),
      'faq.a4': t('home.faqA4'),
      'faq.q5': t('home.faqQ5'),
      'faq.a5': t('home.faqA5'),
      'faq.q6': t('home.faqQ6'),
      'faq.a6': t('home.faqA6'),
      'faq.q7': t('home.faqQ7'),
      'faq.a7': t('home.faqA7'),
      'pricing.per_month': t('home.perMonth'),
      'plan_starter.name': t('home.planStarter'),
      'plan_starter.price': t('home.planStarterPrice'),
      'plan_starter.desc': t('home.planStarterDesc'),
      'plan_starter.item1': t('home.planStarterItem1'),
      'plan_starter.item2': t('home.planStarterItem2'),
      'plan_starter.item3': t('home.planStarterItem3'),
      'plan_starter.item4': t('home.planStarterItem4'),
      'plan_starter.cta': t('home.planStarterAction'),
      'plan_pro.badge': t('home.planPopular'),
      'plan_pro.name': t('home.planPro'),
      'plan_pro.price': t('home.planProPrice'),
      'plan_pro.desc': t('home.planProDesc'),
      'plan_pro.item1': t('home.planProItem1'),
      'plan_pro.item2': t('home.planProItem2'),
      'plan_pro.item3': t('home.planProItem3'),
      'plan_pro.item4': t('home.planProItem4'),
      'plan_pro.item5': t('home.planProItem5'),
      'plan_pro.item6': t('home.planProItem6'),
      'plan_pro.cta': t('home.planProAction'),
      'plan_agency.name': t('home.planAgency'),
      'plan_agency.price': t('home.planAgencyPrice'),
      'plan_agency.desc': t('home.planAgencyDesc'),
      'plan_agency.item1': t('home.planAgencyItem1'),
      'plan_agency.item2': t('home.planAgencyItem2'),
      'plan_agency.item3': t('home.planAgencyItem3'),
      'plan_agency.item4': t('home.planAgencyItem4'),
      'plan_agency.item5': t('home.planAgencyItem5'),
      'plan_agency.cta': t('home.navContacts')
    };
    if (contentPage === 'guide') {
      const guideMap = {
        'seo.title': t('guide.guideTitle'),
        'seo.description': t('guide.heroDesc'),
        'hero.badge': t('guide.trackerBadge'),
        'hero.title': `${t('guide.heroLine1Before')} ${t('guide.heroLine1Highlight')} ${t('guide.heroLine2')}`,
        'hero.description': t('guide.heroDesc'),
        'hero.primary_cta': t('guide.watchVideoTutorial'),
        'hero.secondary_cta': t('guide.readFullDocs'),
        'faq.title': t('guide.faqTitle')
      };
      return guideMap[contentFieldId(section, key)] || '';
    }
    if (contentPage === 'blog') {
      const blogMap = {
        'seo.title': t('blog.title'),
        'seo.description': t('blog.ctaText'),
        'hero.title': t('blog.title'),
        'sidebar.cta_text': t('blog.ctaText'),
        'sidebar.cta_button': t('blog.ctaButton')
      };
      return blogMap[contentFieldId(section, key)] || '';
    }
    if (contentPage === 'terms' || contentPage === 'privacy' || contentPage === 'refund') {
      return '';
    }
    return map[contentFieldId(section, key)] || '';
  };
  const [activeTab, setActiveTab] = useState(initialAdminTab);
  const [users, setUsers] = useState([]);
  const [usersSummary, setUsersSummary] = useState({ total: 0, active: 0, banned: 0, total_links: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [limitEdits, setLimitEdits] = useState({});
  const [updating, setUpdating] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);
  const [viewingUserLoading, setViewingUserLoading] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [revenueAdjEdits, setRevenueAdjEdits] = useState({});
  const [revenueAdjSavingId, setRevenueAdjSavingId] = useState(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [affiliateEdits, setAffiliateEdits] = useState({});
  const [balanceEdits, setBalanceEdits] = useState({});
  const [leadsUserId, setLeadsUserId] = useState('');
  const [leadsStatusFilter, setLeadsStatusFilter] = useState('pending');
  const [affiliateLeads, setAffiliateLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  // Blog state
  const [blogPosts, setBlogPosts] = useState([]);
  const [blogLoading, setBlogLoading] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [blogForm, setBlogForm] = useState({ title: '', slug: '', excerpt: '', body: '', featured_image: '', author_name: '', publish: true });
  const [blogSaving, setBlogSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [userReportModal, setUserReportModal] = useState(null);
  const [userReportLoading, setUserReportLoading] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentSuccess, setContentSuccess] = useState('');
  const [contentForm, setContentForm] = useState(
    Object.fromEntries(
      currentContentFields.map((field) => [
        contentFieldId(field.section, field.key),
        getDefaultContentValue(field.section, field.key)
      ])
    )
  );

  useEffect(() => {
    if (isPlatformAdmin) {
      setActiveTab('affiliates');
      setLoading(false);
      return;
    }
    if (isSuperAdmin) {
      fetchUsers();
    }
  }, [searchTerm, isPlatformAdmin, isSuperAdmin]);

  useEffect(() => {
    if (!viewingUser?.links?.length) {
      setRevenueAdjEdits({});
      return;
    }
    const next = {};
    viewingUser.links.forEach((l) => {
      const adj = l.stats?.revenue_adjustment ?? l.revenue_adjustment ?? 0;
      next[l.id] = String(adj);
    });
    setRevenueAdjEdits(next);
  }, [viewingUser]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    if (activeTab === 'blog') fetchBlogPosts();
    if (activeTab === 'content') fetchPageContent();
  }, [activeTab, contentPage, isSuperAdmin, i18n.language]);

  const fetchPageContent = async () => {
    setContentLoading(true);
    setContentSuccess('');
    try {
      // Use public active content to mirror exactly what users see on site now.
      const res = await api.get(`/api/page-content/${contentPage}`, {
        params: { lang: i18n.language === 'en' ? 'en' : 'uk' }
      });
      const groupedContent = res.data?.content || {};
      const nextForm = Object.fromEntries(
        currentContentFields.map((field) => [
          contentFieldId(field.section, field.key),
          getDefaultContentValue(field.section, field.key)
        ])
      );
      Object.entries(groupedContent).forEach(([section, sectionValues]) => {
        Object.entries(sectionValues || {}).forEach(([key, entry]) => {
          const id = contentFieldId(section, key);
          if (Object.prototype.hasOwnProperty.call(nextForm, id)) {
            nextForm[id] = entry?.content || '';
          }
        });
      });
      setContentForm(nextForm);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load content');
    } finally {
      setContentLoading(false);
    }
  };

  const handleSaveContent = async () => {
    setContentSaving(true);
    setContentSuccess('');
    setError('');
    try {
      await Promise.all(
        currentContentFields.map((field, index) =>
          api.post('/api/page-content', {
            page: contentPage,
            section: field.section,
            key: field.key,
            content: contentForm[contentFieldId(field.section, field.key)] || '',
            content_type: 'text',
            order: index + 1,
            is_active: true,
            lang: i18n.language === 'en' ? 'en' : 'uk'
          })
        )
      );
      setContentSuccess('Saved. Changes are live now.');
      setTimeout(() => setContentSuccess(''), 2500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save content');
    } finally {
      setContentSaving(false);
    }
  };

  const fetchBlogPosts = async () => {
    setBlogLoading(true);
    try {
      const res = await api.get('/api/blog/admin/posts');
      if (res.data?.success) setBlogPosts(res.data.posts || []);
    } catch (e) {
      setError(e.response?.data?.error || t('adminBlog.listTitle'));
    } finally {
      setBlogLoading(false);
    }
  };

  const openNewPost = () => {
    setEditingPost(null);
    setShowBlogForm(true);
    setBlogForm({ title: '', slug: '', excerpt: '', body: '', featured_image: '', author_name: '', publish: true });
  };

  const openEditPost = (post) => {
    setEditingPost(post);
    setShowBlogForm(true);
    setBlogForm({
      title: post.title || '',
      slug: post.slug || '',
      excerpt: post.excerpt || '',
      body: post.body || '',
      featured_image: post.featured_image || '',
      author_name: post.author_name || '',
      publish: !!post.published_at
    });
  };

  const handleBlogImageUpload = async (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await api.post('/api/blog/admin/upload-image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data?.url) setBlogForm((f) => ({ ...f, featured_image: res.data.url }));
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleBlogSave = async () => {
    if (!blogForm.title.trim()) {
      setError(t('adminBlog.title') + ' required');
      return;
    }
    setBlogSaving(true);
    setError('');
    try {
      if (editingPost) {
        await api.put(`/api/blog/admin/posts/${editingPost.id}`, {
          ...blogForm,
          publish: blogForm.publish
        });
      } else {
        await api.post('/api/blog/admin/posts', {
          ...blogForm,
          publish: blogForm.publish
        });
      }
      setEditingPost(null);
      setShowBlogForm(false);
      setBlogForm({ title: '', slug: '', excerpt: '', body: '', featured_image: '', author_name: '', publish: true });
      fetchBlogPosts();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    } finally {
      setBlogSaving(false);
    }
  };

  const handleBlogDelete = async (id) => {
    if (!window.confirm(t('adminBlog.deleteConfirm'))) return;
    try {
      await api.delete(`/api/blog/admin/posts/${id}`);
      fetchBlogPosts();
      if (editingPost?.id === id) {
        setEditingPost(null);
        setShowBlogForm(false);
        setBlogForm({ title: '', slug: '', excerpt: '', body: '', featured_image: '', author_name: '', publish: true });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const blogImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE.replace(/\/$/, '')}${url.startsWith('/') ? url : '/' + url}`;
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/admin/users', {
        params: { search: searchTerm, limit: 'all' }
      });
      console.log('Users response:', response.data);
      if (response.data.success && response.data.users) {
        setUsers(response.data.users);
        if (response.data.summary) {
          setUsersSummary({
            total: Number(response.data.summary.total || 0),
            active: Number(response.data.summary.active || 0),
            banned: Number(response.data.summary.banned || 0),
            total_links: Number(response.data.summary.total_links || 0)
          });
        } else {
          const list = response.data.users || [];
          setUsersSummary({
            total: response.data.pagination?.total ?? list.length,
            active: list.filter((u) => !u.is_banned && u.email_verified).length,
            banned: list.filter((u) => u.is_banned).length,
            total_links: list.reduce((sum, u) => sum + (u.link_count || 0), 0)
          });
        }
        setLimitEdits(
          Object.fromEntries((response.data.users || []).map((u) => [u.id, String(u.link_limit ?? 0)]))
        );
        setAffiliateEdits(
          Object.fromEntries((response.data.users || []).map((u) => [
            u.id,
            {
              role: u.role === 'admin' || u.role === 'affiliate' ? u.role : 'user',
              isAffiliate: u.role === 'affiliate',
              percent: u.affiliate_commission_percent != null ? String(u.affiliate_commission_percent) : '10'
            }
          ]))
        );
        setBalanceEdits(
          Object.fromEntries((response.data.users || []).map((u) => [
            u.id,
            String(u.affiliate_balance ?? 0)
          ]))
        );
      } else if (Array.isArray(response.data)) {
        setUsers(response.data);
        setLimitEdits(
          Object.fromEntries((response.data || []).map((u) => [u.id, String(u.link_limit ?? 0)]))
        );
      } else {
        setUsers([]);
        setUsersSummary({ total: 0, active: 0, banned: 0, total_links: 0 });
        setLimitEdits({});
      }
    } catch (err) {
      console.error('Failed to load users:', err);
      console.error('Error response:', err.response);
      console.error('Error request:', err.request);
      console.error('Error message:', err.message);
      
      let errorMessage = t('admin.errorLoadUsers');
      
      if (err.response) {
        // Server responded with error
        errorMessage = err.response?.data?.error || `Server error: ${err.response.status}`;
        // Only force re-login on auth expiry — never bounce platform admins on 403
        if (err.response.status === 401) {
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        }
      } else if (err.request) {
        // Request was made but no response received
        errorMessage = t('admin.networkError');
      } else {
        // Something else happened
        errorMessage = err.message || t('admin.errorLoadUsers');
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async (userId, isBanned) => {
    try {
      await api.post(`/api/admin/users/${userId}/ban`, {
        ban: !isBanned
      });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorUpdateUser'));
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.role === 'super_admin') return;
    const ok = window.confirm(
      t('admin.confirmDeleteUser', { email: user.email })
    );
    if (!ok) return;
    try {
      setUpdating(true);
      await api.delete(`/api/admin/users/${user.id}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorDeleteUser'));
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateLinkLimit = async (userId) => {
    const nextLimit = limitEdits[userId];
    if (nextLimit === '' || Number(nextLimit) < 0 || Number.isNaN(Number(nextLimit))) {
      setError(t('admin.validLinkLimit'));
      return;
    }

    setUpdating(true);
    try {
      await api.patch(`/api/admin/users/${userId}/limit`, {
        link_limit: parseInt(nextLimit, 10)
      });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorUpdateLimit'));
    } finally {
      setUpdating(false);
    }
  };

  const handleViewUser = async (userId) => {
    try {
      const res = await api.post(`/api/admin/users/${userId}/impersonate-token`);
      saveAdminSession();
      setAuthToken(res.data.token);
      setUser(res.data.user);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorLoadUserData'));
    }
  };

  const handleShareUserReport = async (user) => {
    setUserReportLoading(user.id);
    setError('');
    try {
      const res = await api.post('/api/reports/share', {
        type: 'user_links',
        target_user_id: user.id,
        currency: i18n.language === 'uk' ? '₴' : '$'
      });
      const url = res.data.url;
      await navigator.clipboard.writeText(url).catch(() => {});
      setUserReportModal({ email: user.email, url, copied: true });
      setTimeout(() => setUserReportModal((prev) => (prev ? { ...prev, copied: false } : prev)), 3000);
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorCreateUserReport'));
    } finally {
      setUserReportLoading(null);
    }
  };

  const openEditUser = (user) => {
    setLimitEdits((prev) => ({ ...prev, [user.id]: String(user.link_limit ?? 0) }));
    setAffiliateEdits((prev) => ({
      ...prev,
      [user.id]: {
        role: user.role === 'admin' || user.role === 'affiliate' ? user.role : 'user',
        isAffiliate: user.role === 'affiliate',
        percent: String(user.affiliate_commission_percent ?? 10)
      }
    }));
    setBalanceEdits((prev) => ({
      ...prev,
      [user.id]: String(user.affiliate_balance ?? 0)
    }));
    setEditingUser(user);
  };

  const handleSaveAffiliateRole = async (userId) => {
    const edit = affiliateEdits[userId];
    if (!edit) return;
    const nextRole = edit.role || (edit.isAffiliate ? 'affiliate' : 'user');
    const percent = parseFloat(edit.percent);
    if (nextRole === 'affiliate' && (Number.isNaN(percent) || percent < 0 || percent > 100)) {
      setError(t('admin.invalidCommission'));
      return;
    }
    setUpdating(true);
    try {
      await api.patch(`/api/admin/users/${userId}/affiliate`, {
        role: nextRole,
        commission_percent: nextRole === 'affiliate' ? percent : undefined
      });
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorUpdateUser'));
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveAffiliateBalance = async (userId) => {
    const raw = balanceEdits[userId];
    const balance = parseFloat(raw);
    if (Number.isNaN(balance) || balance < 0) {
      setError(t('admin.invalidBalance'));
      return;
    }
    setUpdating(true);
    try {
      await api.patch(`/api/admin/users/${userId}/balance`, { balance });
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorUpdateUser'));
    } finally {
      setUpdating(false);
    }
  };

  const fetchAffiliateLeads = async (userId, status = leadsStatusFilter) => {
    if (!userId) {
      setAffiliateLeads([]);
      return;
    }
    setLeadsLoading(true);
    try {
      const response = await api.get(`/api/admin/users/${userId}/leads`, { params: { status } });
      setAffiliateLeads(response.data.items || response.data.leads || []);
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorLoadPurchases'));
      setAffiliateLeads([]);
    } finally {
      setLeadsLoading(false);
    }
  };

  const handleApproveLead = async (conversionId) => {
    setUpdating(true);
    try {
      await api.post(`/api/admin/conversions/${conversionId}/approve-lead`);
      if (leadsUserId) await fetchAffiliateLeads(leadsUserId);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorApprove'));
    } finally {
      setUpdating(false);
    }
  };

  const handleRejectLead = async (conversionId) => {
    setUpdating(true);
    try {
      await api.post(`/api/admin/conversions/${conversionId}/reject-lead`);
      if (leadsUserId) await fetchAffiliateLeads(leadsUserId);
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorRejectLead'));
    } finally {
      setUpdating(false);
    }
  };

  const formatAdminMoney = (amount) => {
    const n = Number(amount) || 0;
    const isUk = (i18n.language || '').startsWith('uk');
    return isUk
      ? `${n.toLocaleString('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ₴`
      : `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  };

  const handleSaveRevenueAdjustment = async (linkId) => {
    const raw = revenueAdjEdits[linkId];
    const num = parseFloat(String(raw).replace(',', '.'));
    if (Number.isNaN(num)) {
      setError(t('admin.validRevenueAdj'));
      return;
    }
    const uid = viewingUser?.user?.id;
    if (!uid) return;

    setRevenueAdjSavingId(linkId);
    setError('');
    try {
      await api.patch(`/api/admin/links/${linkId}/revenue-adjustment`, {
        revenue_adjustment: num
      });
      await handleViewUser(uid);
    } catch (err) {
      setError(err.response?.data?.error || t('admin.errorSaveRevenueAdj'));
    } finally {
      setRevenueAdjSavingId(null);
    }
  };

  const handleExportConversionsCsv = async () => {
    try {
      setError('');
      setExportStatus('');
      setExportingCsv(true);
      const response = await api.get('/api/admin/conversions/export', {
        responseType: 'blob',
        timeout: 60000,
        headers: {
          Accept: 'text/csv'
        }
      });

      if (!response.data || response.data.size === 0) {
        throw new Error('Export returned an empty file');
      }

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const disposition = response.headers?.['content-disposition'] || '';
      const fileNameMatch = disposition.match(/filename="?([^"]+)"?/i);
      link.href = url;
      link.setAttribute('download', fileNameMatch?.[1] || `conversions-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setExportStatus('CSV downloaded successfully');
    } catch (err) {
      let message = 'Failed to export conversions CSV';
      const blobData = err.response?.data;
      if (blobData instanceof Blob) {
        try {
          const text = await blobData.text();
          const parsed = JSON.parse(text);
          message = parsed?.error || parsed?.message || message;
        } catch {
          // Keep generic message for non-JSON blob responses
        }
      } else {
        message = err.response?.data?.error || err.message || message;
      }
      setError(message);
      setExportStatus(message);
    } finally {
      setExportingCsv(false);
    }
  };

  const getDisplayName = (user) => {
    if (user.name && String(user.name).trim()) return user.name;
    const emailPrefix = String(user.email || '').split('@')[0] || t('admin.userFallback');
    return emailPrefix
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const getInitials = (user) => {
    const name = getDisplayName(user);
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getUserStatus = (user) => {
    if (user.is_banned) return 'banned';
    if (user.email_verified === false || user.is_verified === false) return 'unverified';
    return 'active';
  };

  const filteredUsers = users.filter((user) => {
    const roleOk = roleFilter === 'all' || user.role === roleFilter;
    const status = getUserStatus(user);
    const statusOk = statusFilter === 'all' || status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const name = getDisplayName(user).toLowerCase();
    const searchOk = !q || name.includes(q) || String(user.email || '').toLowerCase().includes(q);
    return roleOk && statusOk && searchOk;
  });

  return (
    <Layout>
      <div className="max-w-none">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/80 dark:bg-slate-900/70 px-5 py-4 backdrop-blur">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">{t('admin.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{t('admin.subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {isSuperAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setSiteTextModalOpen(true)}
                  className="px-3 py-2 text-sm font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 transition-colors dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-100 dark:hover:bg-amber-900/50"
                >
                  {t('admin.siteTextEditOpen')}
                </button>
                <button
                  type="button"
                  onClick={handleExportConversionsCsv}
                  disabled={exportingCsv}
                  className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {exportingCsv ? t('common.loading') : t('admin.exportCsv')}
                </button>
                <button className="px-3 py-2 text-sm font-semibold rounded-lg bg-violet-700 text-white hover:bg-violet-800 transition-colors">{t('admin.inviteUser')}</button>
              </>
            )}
          </div>
        </div>
        {exportStatus && (
          <div className={`mb-4 rounded-lg border px-3 py-2 text-sm ${exportStatus.toLowerCase().includes('success') ? 'border-green-200 bg-green-50 text-green-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
            {exportStatus}
          </div>
        )}

        <div className="flex gap-2 mb-5 border-b border-slate-200 dark:border-slate-700">
          {isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'users' ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 border border-b-0 border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <Users className="w-4 h-4 inline mr-1.5" /> {t('admin.users')}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('blog')}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'blog' ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 border border-b-0 border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <FileText className="w-4 h-4 inline mr-1.5" /> {t('adminBlog.tab')}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'content' ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 border border-b-0 border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <FileText className="w-4 h-4 inline mr-1.5" /> {t('admin.siteContentTab')}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('affiliates')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'affiliates' ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 border border-b-0 border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <Handshake className="w-4 h-4 inline mr-1.5" /> {t('layout.affiliates')}
          </button>
        </div>

        {activeTab === 'blog' && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t('adminBlog.listTitle')}</h2>
              <button type="button" onClick={openNewPost} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-700 text-white text-sm font-semibold hover:bg-violet-800">
                <Plus className="w-4 h-4" /> {t('adminBlog.newPost')}
              </button>
            </div>
            {(showBlogForm || editingPost) && (
              <div className="mb-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">{editingPost ? t('adminBlog.editPost') : t('adminBlog.newPost')}</h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.title')}</label>
                  <input type="text" value={blogForm.title} onChange={(e) => setBlogForm((f) => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder={t('adminBlog.title')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.slug')}</label>
                  <input type="text" value={blogForm.slug} onChange={(e) => setBlogForm((f) => ({ ...f, slug: e.target.value }))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder="url-slug" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.excerpt')}</label>
                  <textarea value={blogForm.excerpt} onChange={(e) => setBlogForm((f) => ({ ...f, excerpt: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" placeholder={t('adminBlog.excerpt')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.body')}</label>
                  <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{t('adminBlog.bodyHint')}</p>
                  <textarea value={blogForm.body} onChange={(e) => setBlogForm((f) => ({ ...f, body: e.target.value }))} rows={10} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-sm" placeholder={'<h2>Section</h2>\n<p>...</p>'} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.featuredImage')}</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                      <Upload className="w-4 h-4" /> {uploadingImage ? t('common.loading') : t('adminBlog.uploadImage')}
                      <input type="file" accept="image/*" className="hidden" onChange={handleBlogImageUpload} disabled={uploadingImage} />
                    </label>
                    {blogForm.featured_image && (
                      <div className="flex items-center gap-2">
                        <img src={blogImageSrc(blogForm.featured_image)} alt="" className="h-12 w-20 object-cover rounded-lg" />
                        <button type="button" onClick={() => setBlogForm((f) => ({ ...f, featured_image: '' }))} className="text-red-600 text-sm">{t('common.delete')}</button>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('adminBlog.authorName')}</label>
                  <input type="text" value={blogForm.author_name} onChange={(e) => setBlogForm((f) => ({ ...f, author_name: e.target.value }))} className="w-full max-w-xs px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100" />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="blog-publish" checked={blogForm.publish} onChange={(e) => setBlogForm((f) => ({ ...f, publish: e.target.checked }))} className="rounded border-slate-300 text-violet-600" />
                  <label htmlFor="blog-publish" className="text-sm text-slate-700 dark:text-slate-300">{t('adminBlog.publish')}</label>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={handleBlogSave} disabled={blogSaving} className="px-4 py-2 rounded-lg bg-violet-700 text-white font-semibold hover:bg-violet-800 disabled:opacity-50">{blogSaving ? t('common.loading') : t('adminBlog.save')}</button>
                  <button type="button" onClick={() => { setEditingPost(null); setShowBlogForm(false); setBlogForm({ title: '', slug: '', excerpt: '', body: '', featured_image: '', author_name: '', publish: true }); }} className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300">{t('adminBlog.cancel')}</button>
                </div>
              </div>
            )}
            {blogLoading ? (
              <p className="text-slate-500 py-4">{t('common.loading')}</p>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      <th className="text-left px-4 py-3 font-semibold">{t('adminBlog.title')}</th>
                      <th className="text-left px-4 py-3 font-semibold">{t('adminBlog.created')}</th>
                      <th className="text-left px-4 py-3 font-semibold">Status</th>
                      <th className="text-left px-4 py-3 font-semibold">{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogPosts.map((p) => (
                      <tr key={p.id} className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{p.title}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{new Date(p.created_at).toLocaleDateString(i18n.language === 'uk' ? 'uk-UA' : 'en-US')}</td>
                        <td className="px-4 py-3">{p.published_at ? <span className="text-green-600">{t('adminBlog.published')}</span> : <span className="text-amber-600">{t('adminBlog.draft')}</span>}</td>
                        <td className="px-4 py-3">
                          <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-400 mr-2 hover:underline">View</a>
                          <button type="button" onClick={() => openEditPost(p)} className="text-slate-600 dark:text-slate-400 hover:underline mr-2">{t('common.edit')}</button>
                          <button type="button" onClick={() => handleBlogDelete(p.id)} className="text-red-600 dark:text-red-400 hover:underline">{t('adminBlog.delete')}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {blogPosts.length === 0 && <p className="p-6 text-slate-500 text-center">{t('blog.noPosts')}</p>}
              </div>
            )}
          </>
        )}

        {activeTab === 'content' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t('admin.siteContentTitle')}</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('admin.siteContentHint')}</p>
              </div>
              <button
                type="button"
                onClick={handleSaveContent}
                disabled={contentSaving || contentLoading}
                className="shrink-0 px-4 py-2 rounded-lg bg-violet-700 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-50"
              >
                {contentSaving ? t('admin.siteContentSaving') : t('admin.siteContentSave')}
              </button>
            </div>

            <div className="mb-6 rounded-xl border-2 border-violet-400/60 bg-violet-50/80 p-4 dark:border-violet-500/50 dark:bg-violet-950/40">
              <label className="mb-2 block text-sm font-bold text-violet-900 dark:text-violet-200" htmlFor="admin-site-content-page">
                {t('admin.siteContentPageLabel')}
              </label>
              <select
                id="admin-site-content-page"
                value={contentPage}
                onChange={(e) => setContentPage(e.target.value)}
                className="w-full max-w-xl rounded-lg border-2 border-violet-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 shadow-sm dark:border-violet-600 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="home">{t('admin.pageHome')}</option>
                <option value="guide">{t('admin.pageGuide')}</option>
                <option value="blog">{t('admin.pageBlog')}</option>
                <option value="terms">{t('admin.pageTerms')}</option>
                <option value="privacy">{t('admin.pagePrivacy')}</option>
                <option value="refund">{t('admin.pageRefund')}</option>
              </select>
              {typeof __BUILD_ID__ !== 'undefined' && (
                <p className="mt-3 font-mono text-xs text-violet-800/90 dark:text-violet-300/90">
                  {t('admin.siteContentBuildLabel')} <span className="font-bold">{String(__BUILD_ID__)}</span>
                </p>
              )}
              <p className="mt-2 text-xs leading-relaxed text-violet-900/80 dark:text-violet-200/80 whitespace-pre-wrap">
                {t('admin.siteContentDeployReminder')}
              </p>
            </div>

            {contentSuccess && (
              <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
                {contentSuccess}
              </div>
            )}

            {contentLoading ? (
              <p className="text-sm text-slate-500">{t('common.loading')}</p>
            ) : (
              <div className="space-y-4">
                {currentContentFields.map((field) => {
                  const id = contentFieldId(field.section, field.key);
                  return (
                    <div key={id}>
                      <label className="block mb-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                        {field.label}
                        <span className="ml-2 text-xs font-normal text-slate-400">{field.section}.{field.key}</span>
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={contentForm[id] || ''}
                          onChange={(e) => setContentForm((prev) => ({ ...prev, [id]: e.target.value }))}
                          rows={3}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
                        />
                      ) : (
                        <input
                          type="text"
                          value={contentForm[id] || ''}
                          onChange={(e) => setContentForm((prev) => ({ ...prev, [id]: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-violet-100 flex items-center justify-center"><Users className="w-5 h-5 text-violet-600" /></div>
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{usersSummary.total}</p>
              <p className="text-xs text-slate-500 mt-1">{t('admin.totalUsers')}</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center"><UserCheck className="w-5 h-5 text-green-600" /></div>
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{usersSummary.active}</p>
              <p className="text-xs text-slate-500 mt-1">{t('admin.active')}</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center"><LinkIcon className="w-5 h-5 text-blue-600" /></div>
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{usersSummary.total_links}</p>
              <p className="text-xs text-slate-500 mt-1">{t('admin.totalLinks')}</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center"><Ban className="w-5 h-5 text-red-600" /></div>
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{usersSummary.banned}</p>
              <p className="text-xs text-slate-500 mt-1">{t('admin.banned')}</p>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('admin.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 text-sm text-slate-900 placeholder-slate-400"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700"
          >
            <option value="all">{t('admin.allRoles')}</option>
            <option value="super_admin">{t('layout.superAdmin')}</option>
            <option value="admin">{t('layout.administrator')}</option>
            <option value="user">{t('layout.user')}</option>
            <option value="affiliate">{t('layout.affiliate')}</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700"
          >
            <option value="all">{t('admin.allStatuses')}</option>
            <option value="active">{t('admin.active')}</option>
            <option value="unverified">{t('admin.unverified')}</option>
            <option value="banned">{t('admin.banned')}</option>
          </select>
        </div>

        <div className="hidden mb-6 bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-lg font-bold text-slate-900 mb-1">{t('admin.moderationTitleShort')}</h3>
          <p className="text-sm text-slate-500 mb-4">{t('admin.moderationDescAdmin')}</p>
          <div className="flex flex-wrap items-end gap-3 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t('admin.affiliateCol')}</label>
              <select
                value={leadsUserId}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeadsUserId(id);
                  fetchAffiliateLeads(id, leadsStatusFilter);
                }}
                className="min-w-[240px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
              >
                <option value="">{t('admin.selectAffiliate')}</option>
                {users.filter((u) => u.role === 'affiliate').map((u) => (
                  <option key={u.id} value={String(u.id)}>{getDisplayName(u)} ({u.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t('admin.statusCol')}</label>
              <select
                value={leadsStatusFilter}
                onChange={(e) => {
                  const status = e.target.value;
                  setLeadsStatusFilter(status);
                  if (leadsUserId) fetchAffiliateLeads(leadsUserId, status);
                }}
                className="min-w-[160px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
              >
                <option value="pending">{t('dashboard.ordersFilterPending')}</option>
                <option value="approved">{t('dashboard.ordersFilterApproved')}</option>
                <option value="rejected">{t('dashboard.ordersFilterRejected')}</option>
              </select>
            </div>
            {leadsUserId && (
              <button
                type="button"
                onClick={() => fetchAffiliateLeads(leadsUserId, leadsStatusFilter)}
                disabled={leadsLoading}
                className="px-4 py-2 bg-violet-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
              >
                {t('common.refresh')}
              </button>
            )}
          </div>
          {leadsLoading ? (
            <p className="text-sm text-slate-500">{t('common.loading')}</p>
          ) : leadsUserId && affiliateLeads.length === 0 ? (
            <p className="text-sm text-slate-500">
              {leadsStatusFilter === 'pending' ? t('admin.noPurchasesPending') : t('admin.noRecords')}
            </p>
          ) : leadsUserId ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="text-left px-3 py-2">{t('admin.dateCol')}</th>
                    <th className="text-left px-3 py-2">{t('admin.typeCol')}</th>
                    <th className="text-left px-3 py-2">{t('admin.linkCol')}</th>
                    <th className="text-left px-3 py-2">Order ID</th>
                    <th className="text-left px-3 py-2">{t('admin.amountCol')}</th>
                    <th className="text-left px-3 py-2">{t('admin.commissionCol')}</th>
                    <th className="text-left px-3 py-2">{t('admin.actionsCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {affiliateLeads.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-3 py-2 whitespace-nowrap">{new Date(item.created_at).toLocaleString('uk-UA')}</td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${item.event_type === 'sale' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                          {item.event_type === 'sale' ? t('admin.purchase') : t('admin.lead')}
                        </span>
                      </td>
                      <td className="px-3 py-2 max-w-[200px] truncate" title={item.link_url || item.link_name || item.link_code}>
                        {item.link_name || item.link_code || `#${item.link_id}`}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-slate-500">{item.order_id || '—'}</td>
                      <td className="px-3 py-2 font-semibold">{formatAdminMoney(item.order_value)}</td>
                      <td className="px-3 py-2 text-emerald-700">{formatAdminMoney(item.commission_amount)}</td>
                      <td className="px-3 py-2">
                        {leadsStatusFilter === 'pending' ? (
                          <div className="flex gap-2">
                            <button type="button" onClick={() => handleApproveLead(item.id)} disabled={updating} className="px-3 py-1 bg-green-600 text-white rounded text-xs font-semibold disabled:opacity-50">{t('admin.approve')}</button>
                            <button type="button" onClick={() => handleRejectLead(item.id)} disabled={updating} className="px-3 py-1 bg-red-600 text-white rounded text-xs font-semibold disabled:opacity-50">{t('admin.reject')}</button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white/90 backdrop-blur rounded-2xl border border-violet-100 p-10 text-center text-slate-500 text-sm">
            {t('admin.loadingUsers')}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <p className="text-2xl font-bold text-slate-900">{t('admin.users')}</p>
              <p className="text-sm text-slate-500">{t('admin.showingUsers', { shown: filteredUsers.length, total: usersSummary.total || users.length })}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="text-left px-5 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.user')}</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.role')}</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.status')}</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.links')}</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.limit')}</th>
                    <th className="hidden text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">Афілейт %</th>
                    <th className="hidden text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">Баланс</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.joined')}</th>
                    <th className="text-left px-4 py-3 font-semibold uppercase text-xs tracking-wider">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70 align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-violet-500 text-white text-xs font-bold flex items-center justify-center">
                            {getInitials(user)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 leading-none">{getDisplayName(user)}</p>
                            <p className="text-sm text-slate-500 mt-1">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {user.role === 'super_admin' ? (
                          <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-violet-100 text-violet-700 border border-violet-200">{t('layout.superAdmin')}</span>
                        ) : user.role === 'admin' ? (
                          <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-700 border border-sky-200">{t('layout.administrator')}</span>
                        ) : user.role === 'affiliate' ? (
                          <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">{t('layout.affiliate')}</span>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200">{t('layout.user')}</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {getUserStatus(user) === 'banned' && <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 border border-red-200">{t('admin.banned')}</span>}
                        {getUserStatus(user) === 'unverified' && <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 border border-amber-200">{t('admin.unverified')}</span>}
                        {getUserStatus(user) === 'active' && <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700 border border-green-200">{t('admin.active')}</span>}
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">{user.link_count || 0}</td>
                      <td className="hidden px-4 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={limitEdits[user.id] ?? user.link_limit ?? 0}
                            onChange={(e) => setLimitEdits((prev) => ({ ...prev, [user.id]: e.target.value }))}
                            className="w-16 px-2 py-1.5 bg-white rounded-lg border border-slate-200 text-slate-800 text-sm"
                          />
                          <button
                            onClick={() => handleUpdateLinkLimit(user.id)}
                            disabled={updating}
                            className="px-3 py-1.5 bg-violet-700 text-white rounded-lg text-sm font-semibold hover:bg-violet-800 disabled:opacity-50"
                          >
                            {t('common.save')}
                          </button>
                        </div>
                      </td>
                      <td className="hidden px-4 py-4">
                        {user.role === 'super_admin' ? (
                          <span className="text-slate-400 text-xs">—</span>
                        ) : (
                          <div className="flex flex-col gap-2 min-w-[140px]">
                            <label className="flex items-center gap-2 text-xs text-slate-600">
                              <input
                                type="checkbox"
                                checked={affiliateEdits[user.id]?.isAffiliate ?? user.role === 'affiliate'}
                                onChange={(e) => setAffiliateEdits((prev) => ({
                                  ...prev,
                                  [user.id]: {
                                    ...(prev[user.id] || { percent: '10' }),
                                    isAffiliate: e.target.checked
                                  }
                                }))}
                              />
                              Афілейт
                            </label>
                            {(affiliateEdits[user.id]?.isAffiliate ?? user.role === 'affiliate') && (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={affiliateEdits[user.id]?.percent ?? ''}
                                  onChange={(e) => setAffiliateEdits((prev) => ({
                                    ...prev,
                                    [user.id]: { ...(prev[user.id] || { isAffiliate: true }), percent: e.target.value }
                                  }))}
                                  className="w-16 px-2 py-1 bg-white rounded-lg border border-slate-200 text-sm"
                                />
                                <span className="text-xs text-slate-500">%</span>
                              </div>
                            )}
                            <button
                              onClick={() => handleSaveAffiliateRole(user.id)}
                              disabled={updating}
                              className="px-2 py-1 bg-violet-700 text-white rounded text-xs font-semibold disabled:opacity-50"
                            >
                              {t('admin.saveRole')}
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {user.role === 'affiliate' ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={balanceEdits[user.id] ?? user.affiliate_balance ?? 0}
                              onChange={(e) => setBalanceEdits((prev) => ({ ...prev, [user.id]: e.target.value }))}
                              className="w-24 px-2 py-1 bg-white rounded-lg border border-slate-200 text-sm"
                            />
                            <button
                              onClick={() => handleSaveAffiliateBalance(user.id)}
                              disabled={updating}
                              className="px-2 py-1 bg-slate-800 text-white rounded text-xs"
                            >
                              OK
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{new Date(user.created_at).toLocaleDateString(i18n.language === 'uk' ? 'uk-UA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            onClick={() => handleViewUser(user.id)}
                            className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                            title={t('admin.viewStats')}
                          >
                            {t('admin.view')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareUserReport(user)}
                            disabled={userReportLoading === user.id}
                            className="px-3 py-1.5 bg-violet-50 border border-violet-200 text-violet-700 rounded-lg hover:bg-violet-100 transition-colors text-sm font-medium disabled:opacity-50"
                            title={t('admin.userReport')}
                          >
                            {userReportLoading === user.id ? t('admin.creatingUserReport') : t('admin.userReport')}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditUser(user)}
                            disabled={user.role === 'super_admin'}
                            className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {t('common.edit')}
                          </button>
                          <button
                            onClick={() => handleBanUser(user.id, user.is_banned)}
                            disabled={user.role === 'super_admin'}
                            className={`px-3 py-1.5 rounded-lg transition-colors text-sm border ${
                              user.is_banned
                                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                            title={user.is_banned ? t('admin.unban') : t('admin.ban')}
                          >
                            {user.is_banned ? t('admin.unban') : t('admin.ban')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user)}
                            disabled={user.role === 'super_admin' || updating}
                            className="px-3 py-1.5 rounded-lg transition-colors text-sm border bg-white text-red-700 border-red-300 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            title={t('admin.deleteUser')}
                          >
                            {t('common.delete')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 text-sm text-slate-500">
              {t('admin.showingUsers', { shown: filteredUsers.length, total: usersSummary.total || users.length })}
            </div>
          </div>
        )}
          </>
        )}

        {activeTab === 'affiliates' && <AffiliatesTab />}

        {viewingUser &&
          createPortal(
            <div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-[10001] p-4"
              onClick={() => setViewingUser(null)}
            >
            <div
              className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-violet-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('admin.linksFor', { email: viewingUser.user?.email || '…' })}
                  </h2>
                  <p className="text-slate-500 mt-1">
                    {t('admin.totalLinksCount', { count: viewingUser.links?.length || 0 })}
                  </p>
                </div>
                <button
                  onClick={() => setViewingUser(null)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6">
                {viewingUserLoading || viewingUser.loading ? (
                  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin text-violet-600 mb-3" />
                    <p className="text-sm">{t('common.loading')}</p>
                  </div>
                ) : viewingUser.links?.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-slate-500">{t('admin.noLinksYet')}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {viewingUser.links.map((link) => (
                      <div
                        key={link.id}
                        className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                      >
                        <p className="font-semibold text-slate-900 mb-3 break-all">{link.original_url}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500">{t('dashboard.uniqueClicks')}</p>
                            <p className="font-bold text-slate-900">{link.stats.unique_clicks}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">{t('dashboard.totalClicks')}</p>
                            <p className="font-bold text-slate-900">{link.stats.total_clicks}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">{t('admin.conversions')}</p>
                            <p className="font-bold text-green-600">{link.stats.conversions}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">{t('admin.revenueAdjusted')}</p>
                            <p className="font-bold text-emerald-600">
                              {formatAdminMoney(link.stats.total_revenue)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm border-t border-slate-200 pt-4">
                          <div>
                            <p className="text-slate-500">{t('admin.revenueRaw')}</p>
                            <p className="font-mono text-slate-800">
                              {formatAdminMoney(link.stats.raw_total_revenue ?? link.stats.total_revenue)}
                            </p>
                          </div>
                          <div className="sm:text-right sm:pl-4">
                            <p className="text-slate-500 mb-1">{t('admin.revenueCorrection')}</p>
                            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                              <input
                                type="number"
                                step="0.01"
                                value={revenueAdjEdits[link.id] ?? '0'}
                                onChange={(e) =>
                                  setRevenueAdjEdits((prev) => ({ ...prev, [link.id]: e.target.value }))
                                }
                                className="w-36 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveRevenueAdjustment(link.id)}
                                disabled={revenueAdjSavingId === link.id}
                                className="px-3 py-1.5 bg-violet-700 text-white rounded-lg text-sm font-semibold hover:bg-violet-800 disabled:opacity-50"
                              >
                                {revenueAdjSavingId === link.id ? t('common.loading') : t('common.save')}
                              </button>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 text-left sm:text-right">{t('admin.revenueAdjHint')}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>

      {userReportModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[10003] flex items-center justify-center bg-black/50 p-4"
            onClick={() => setUserReportModal(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                    <Share2 className="w-4 h-4 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{t('admin.userReport')}</h3>
                    <p className="text-xs text-slate-500 truncate max-w-[240px]">{userReportModal.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUserReportModal(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-500">{t('admin.userReportHint')}</p>

              <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 flex items-center gap-2">
                <a
                  href={userReportModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-xs text-violet-700 font-mono truncate hover:underline"
                >
                  {userReportModal.url}
                </a>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(userReportModal.url);
                    setUserReportModal((prev) => ({ ...prev, copied: true }));
                    setTimeout(() => setUserReportModal((prev) => (prev ? { ...prev, copied: false } : prev)), 2000);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    userReportModal.copied
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-violet-600 text-white hover:bg-violet-700'
                  }`}
                >
                  {userReportModal.copied ? (
                    <><Check className="w-4 h-4" />{t('common.copied')}</>
                  ) : (
                    <><Copy className="w-4 h-4" />{t('admin.copyReportLink')}</>
                  )}
                </button>
                <a
                  href={userReportModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  {t('admin.openReport')}
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}

      {editingUser &&
        createPortal(
          <div
            className="fixed inset-0 z-[10002] flex items-center justify-center bg-black/50 p-4"
            onClick={() => setEditingUser(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t('common.edit')}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{editingUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{t('admin.limit')}</label>
              <input
                type="number"
                min="0"
                value={limitEdits[editingUser.id] ?? editingUser.link_limit ?? 0}
                onChange={(e) => setLimitEdits((prev) => ({ ...prev, [editingUser.id]: e.target.value }))}
                className="mb-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />

              {editingUser.role !== 'super_admin' && (
                <div className="mb-4 space-y-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{t('admin.role')}</label>
                  <select
                    value={
                      affiliateEdits[editingUser.id]?.role
                      || (editingUser.role === 'admin' || editingUser.role === 'affiliate' ? editingUser.role : 'user')
                    }
                    onChange={(e) => setAffiliateEdits((prev) => ({
                      ...prev,
                      [editingUser.id]: {
                        ...(prev[editingUser.id] || { percent: String(editingUser.affiliate_commission_percent ?? 10) }),
                        role: e.target.value,
                        isAffiliate: e.target.value === 'affiliate',
                        percent: prev[editingUser.id]?.percent ?? String(editingUser.affiliate_commission_percent ?? 10)
                      }
                    }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="user">{t('admin.roleUser')}</option>
                    <option value="affiliate">{t('admin.roleAffiliate')}</option>
                    <option value="admin">{t('admin.roleAdministrator')}</option>
                  </select>

                  {(affiliateEdits[editingUser.id]?.role === 'affiliate'
                    || (!(affiliateEdits[editingUser.id]?.role) && editingUser.role === 'affiliate')) && (
                    <>
                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                          {t('admin.commissionPercent')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={affiliateEdits[editingUser.id]?.percent ?? ''}
                          onChange={(e) => setAffiliateEdits((prev) => ({
                            ...prev,
                            [editingUser.id]: {
                              ...(prev[editingUser.id] || { role: 'affiliate', isAffiliate: true }),
                              percent: e.target.value
                            }
                          }))}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                          {t('admin.balance')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={balanceEdits[editingUser.id] ?? editingUser.affiliate_balance ?? 0}
                          onChange={(e) => setBalanceEdits((prev) => ({ ...prev, [editingUser.id]: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={async () => {
                    const uid = editingUser.id;
                    await handleUpdateLinkLimit(uid);
                    if (editingUser.role !== 'super_admin') {
                      await handleSaveAffiliateRole(uid);
                      const nextRole = affiliateEdits[uid]?.role
                        || (affiliateEdits[uid]?.isAffiliate || editingUser.role === 'affiliate' ? 'affiliate' : 'user');
                      if (nextRole === 'affiliate') {
                        await handleSaveAffiliateBalance(uid);
                      }
                    }
                    setEditingUser(null);
                  }}
                  className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {updating ? t('common.loading') : t('common.save')}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {siteTextModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[10003] flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setSiteTextModalOpen(false)}
          >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">{t('admin.siteTextEditModalHeading')}</h3>
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{t('admin.siteTextEditModalDesc')}</p>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">{t('admin.siteContentPageLabel')}</label>
            <select
              value={siteTextTargetPage}
              onChange={(e) => setSiteTextTargetPage(e.target.value)}
              className="mb-6 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="home">{t('admin.pageHome')}</option>
              <option value="guide">{t('admin.pageGuide')}</option>
              <option value="blog">{t('admin.pageBlog')}</option>
              <option value="terms">{t('admin.pageTerms')}</option>
              <option value="privacy">{t('admin.pagePrivacy')}</option>
              <option value="refund">{t('admin.pageRefund')}</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSiteTextModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  startEdit(siteTextTargetPage);
                  setSiteTextModalOpen(false);
                }}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                {t('admin.siteTextEditGo')}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </Layout>
  );
}
