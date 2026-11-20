<template>
  <section class="page container">
    <div class="contact">
      <p class="eyebrow">Kontakt</p>
      <h1 class="page-title">Napisz do mnie</h1>
      <p class="lead">{{ site.contact.intro }}</p>
      <form class="contact__form" @submit.prevent="onSubmit">
        <label class="contact__label" for="email">Twój e-mail</label>
        <input
          id="email"
          v-model.trim="form.email"
          class="contact__input"
          type="email"
          name="email"
          placeholder="jan.kowalski@example.com"
          autocomplete="email"
          required
        />
        <label class="contact__label" for="message">Wiadomość</label>
        <textarea
          id="message"
          v-model="form.message"
          class="contact__input contact__input--textarea"
          name="message"
          rows="6"
          placeholder="Treść wiadomości…"
          required
        ></textarea>
        <p v-if="errors.length" class="contact__errors" role="alert">
          <span v-for="error in errors" :key="error" class="contact__error-item">
            {{ error }}
          </span>
        </p>
        <button class="button" type="submit" :disabled="sending">
          {{ sending ? 'Wysyłanie…' : 'Wyślij wiadomość' }}
          </button>
        <p v-if="sent" class="contact__sent" role="status">
          Dziękuję za wiadomość!
          <span v-if="!web3formsConfigured">
            (Tryb demo — ustaw klucz Web3Forms w pliku .env, aby wysyłać
            prawdziwe maile.)
          </span>
        </p>
        <p v-else-if="failed" class="contact__failed" role="alert">
          Nie udało się wysłać wiadomości — spróbuj ponownie za chwilę.
        </p>
        <p v-else class="contact__hint">
          Pola e-mail i wiadomość są wymagane.
        </p>
        <input type="hidden" name="bot-field" value="true" />
      </form>
    </div>
  </section>
</template>

<script>
import site from '~/data/site.json'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'

export default {
  name: 'ContactView',
  setup() {
    useHead({ title: 'Kontakt' })
    const accessKey = useRuntimeConfig().public.web3formsAccessKey || ''
    return { accessKey }
  },
  data() {
    return {
      site,
      form: {
        email: '',
        message: '',
      },
      errors: [],
      sending: false,
      sent: false,
      failed: false,
    }
  },
  computed: {
    web3formsConfigured() {
      return this.accessKey.length > 0
    },
  },
  methods: {
    validate() {
      const errors = []
      if (!this.form.email) errors.push('Podaj swój adres e-mail.')
      if (this.form.email && !EMAIL_RE.test(this.form.email)) {
        errors.push('Podaj poprawny adres e-mail, np. jan.kowalski@example.com.')
      }
      if (!this.form.message) {
        errors.push('Treść wiadomości nie może być pusta.')
      }
      return errors
    },
    async onSubmit() {
      this.errors = this.validate()
      if (this.errors.length) return
      this.sent = false
      this.failed = false
      this.sending = true
      try {
        if (!this.web3formsConfigured) {
          // Tryb demo: brak klucza Web3Forms w .env — symulacja lokalna.
          await new Promise((resolve) => setTimeout(resolve, 600))
        } else {
          const response = await fetch(WEB3FORMS_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_key: this.accessKey,
              subject: 'Wiadomość ze strony autorskiej',
              from_name: 'Strona autorska',
              email: this.form.email,
              message: this.form.message,
            }),
          })
          const result = await response.json()
          if (!result.success) throw new Error(result.message)
        }
        this.sent = true
        this.form.email = ''
        this.form.message = ''
      } catch {
        this.failed = true
      } finally {
        this.sending = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.contact {
  max-width: 640px;

  &__form {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-top: 1.6rem;
  }

  &__label {
    font-size: 0.78rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--c-text-faint);
    margin-top: 0.6rem;
  }

  &__input {
    background: var(--c-surface);
    border: 1px solid var(--c-border);
    color: var(--c-text);
    border-radius: 4px;
    padding: 0.7rem 0.9rem;
    font: inherit;
    transition: border-color 0.2s ease;

    &::placeholder {
      color: var(--c-text-faint);
    }

    &:focus {
      outline: none;
      border-color: var(--c-accent);
    }

    &--textarea {
      resize: vertical;
      min-height: 140px;
    }
  }

  &__errors {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0.4rem 0 0;
  }

  &__error-item {
    color: var(--c-danger, #d08770);
    font-size: 0.9rem;
    margin: 0;
  }

  &__sent,
  &__hint,
  &__failed {
    font-size: 0.88rem;
    margin: 0.4rem 0 0;
  }

  &__sent {
    color: var(--c-accent-bright);
  }

  &__hint {
    color: var(--c-text-faint);
  }

  &__failed {
    color: var(--c-danger, #d08770);
  }
}

.button {
  margin-top: 0.8rem;
  align-self: flex-start;
}
</style>
