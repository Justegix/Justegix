import { config } from '../config'
import { fixtureRepo } from './fixture'
import { supabaseRepo } from './supabase'
import type { ListingRepo } from './types'

export type { ListingRepo } from './types'

export function getRepo(): ListingRepo {
  return config.dataSource === 'fixture' ? fixtureRepo() : supabaseRepo()
}
