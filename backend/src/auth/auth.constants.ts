const secret = process.env.JWT_SECRET ?? 'dev-secret-ganti-di-produksi'

if (process.env.NODE_ENV === 'production' && secret.length < 32) {
  throw new Error('JWT_SECRET production harus berisi minimal 32 karakter acak.')
}

export const JWT_SECRET = secret
