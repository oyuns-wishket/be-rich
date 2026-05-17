'use client'

import { useState } from 'react'
import { AppShell } from '@/shared/ui'
import {
  useConnectStore,
  InstitutionPicker,
  CredentialForm,
  ConnectedList,
} from '@/features/connect'
import type { Institution } from '@/shared/config/institutions'

export default function ConnectPage() {
  const { connectedId, setConnectedId, addInstitution, institutions } = useConnectStore()
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConnect = async (id: string, password: string) => {
    if (!selectedInstitution) return
    setIsLoading(true)
    setError(null)

    try {
      const isFirstConnect = !connectedId
      const endpoint = isFirstConnect ? '/api/codef/connect' : '/api/codef/add'
      const body = isFirstConnect
        ? {
            organization: selectedInstitution.code,
            businessType: selectedInstitution.businessType,
            id,
            password,
          }
        : {
            connectedId,
            organization: selectedInstitution.code,
            businessType: selectedInstitution.businessType,
            id,
            password,
          }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? '연결에 실패했습니다.')
        return
      }

      if (isFirstConnect) {
        const data = await res.json()
        setConnectedId(data.connectedId, {
          code: selectedInstitution.code,
          name: selectedInstitution.name,
          businessType: selectedInstitution.businessType,
        })
      } else {
        addInstitution({
          code: selectedInstitution.code,
          name: selectedInstitution.name,
          businessType: selectedInstitution.businessType,
        })
      }

      setSelectedInstitution(null)
    } catch {
      setError('연결 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const disabledCodes = institutions.map((i) => i.code)

  return (
    <AppShell title="금융기관 연결">
      <div className="space-y-6">
        {selectedInstitution ? (
          <div className="flex justify-center">
            <CredentialForm
              institution={selectedInstitution}
              onSubmit={handleConnect}
              onCancel={() => {
                setSelectedInstitution(null)
                setError(null)
              }}
              isLoading={isLoading}
              error={error}
            />
          </div>
        ) : (
          <InstitutionPicker onSelect={setSelectedInstitution} disabledCodes={disabledCodes} />
        )}

        <ConnectedList />
      </div>
    </AppShell>
  )
}
