import { Global, Module } from '@nestjs/common'
import { TOKENS } from '../common/tokens'
import { MailerService } from './mailer.service'
import { SupabaseService } from './supabase.service'

/** Infrastructure providers shared by every feature module. */
@Global()
@Module({
  providers: [
    SupabaseService,
    MailerService,
    { provide: TOKENS.SUPABASE, useExisting: SupabaseService },
    { provide: TOKENS.MAILER, useExisting: MailerService },
  ],
  exports: [SupabaseService, MailerService, TOKENS.SUPABASE, TOKENS.MAILER],
})
export class LibModule {}
