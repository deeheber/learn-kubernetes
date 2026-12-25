{{/* Every object is named after the release, so two releases can share a cluster. */}}
{{- define "st.name" -}}
{{- printf "%s-%s" .root.Release.Name .part | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "st.labels" -}}
app.kubernetes.io/name: {{ .part }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
app.kubernetes.io/managed-by: {{ .root.Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .root.Chart.Name .root.Chart.Version }}
{{- end -}}

{{- define "st.selector" -}}
app.kubernetes.io/name: {{ .part }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
{{- end -}}

{{- define "st.image" -}}
{{- if .image.digest -}}
{{ .image.repository }}@{{ .image.digest }}
{{- else -}}
{{ .image.repository }}:{{ .root.Values.image.tag | default .root.Chart.AppVersion }}
{{- end -}}
{{- end -}}

{{/* The database password: a Kubernetes Secret in internal mode, an ARN to look up in external mode. */}}
{{- define "st.dbCredentialEnv" -}}
{{- if eq .Values.database.mode "internal" -}}
- name: PGPASSWORD
  valueFrom:
    secretKeyRef:
      name: {{ .Values.database.internal.existingSecret }}
      key: password
{{- else if eq .Values.database.mode "external" -}}
- name: DB_SECRET_ARN
  value: {{ required "database.external.secretArn is required when database.mode is external" .Values.database.external.secretArn | quote }}
{{- else -}}
{{- fail (printf "database.mode must be internal or external, got %q" .Values.database.mode) -}}
{{- end -}}
{{- end -}}

{{- define "st.podSecurity" -}}
runAsNonRoot: true
runAsUser: 1000
seccompProfile:
  type: RuntimeDefault
{{- end -}}

{{- define "st.containerSecurity" -}}
allowPrivilegeEscalation: false
readOnlyRootFilesystem: true
capabilities:
  drop: ["ALL"]
{{- end -}}
