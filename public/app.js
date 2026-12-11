inquiryForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(inquiryForm);
  const payload = Object.fromEntries(formData.entries());

  // KULLANIM NOTU: Gerçek kayıt göndermek için aşağıdaki // satırlarını açın:
  // try {
  //   const res = await fetch('/api/inquiries', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(payload)
  //   });
  //   const data = await res.json();
  //   if (!res.ok) throw new Error(data.error || 'Gönderim başarısız');
  //
  //   formFeedback.textContent = 'Talebiniz başarıyla kaydedildi. Ekibimiz en kısa sürede dönüş yapacaktır.';
  //   formFeedback.className = 'block text-center text-xs font-semibold text-emerald-700';
  //   inquiryForm.reset();
  // } catch (err) {
  //   formFeedback.textContent = err.message;
  //   formFeedback.className = 'block text-center text-xs font-semibold text-red-600';
  // }

  formFeedback.textContent = `Demo görünüm: "${payload.business_name}" talebi için veritabanı kayıt satırı // ile kapalıdır.`;
  formFeedback.className = 'block text-center text-xs font-semibold text-[#8C4A27]';
});