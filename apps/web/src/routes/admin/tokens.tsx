import {useState, useCallback} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Snackbar,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {useAuth} from "../../auth/AuthContext";
import {isSuperAdmin} from "@adrise/core-auth";
import {trpc} from "../../trpc/client";

export const Route = createFileRoute("/admin/tokens")({
  component: TokenSettingsPage,
});

function TokenSettingsPage() {
  const {user} = useAuth();
  const queryClient = useQueryClient();

  const [tokenDialog, setTokenDialog] = useState<{open: boolean; accountId: string; accountName: string}>({
    open: false,
    accountId: "",
    accountName: "",
  });
  const [tokenInput, setTokenInput] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{accountId: string; name: string} | null>(null);
  const [snack, setSnack] = useState<{open: boolean; message: string}>({open: false, message: ""});

  const accountsQuery = useQuery({
    ...trpc.settings.listAccounts.queryOptions(),
    staleTime: 60_000,
  });

  const saveMutation = useMutation({
    ...trpc.settings.saveToken.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["settings", "listAccounts"]]});
      setTokenDialog({open: false, accountId: "", accountName: ""});
      setTokenInput("");
      setSnack({open: true, message: "토큰이 저장되었습니다"});
    },
    onError: (err) => {
      setSnack({open: true, message: `토큰 저장 실패: ${err.message}`});
    },
  });

  const deleteMutation = useMutation({
    ...trpc.settings.deleteToken.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["settings", "listAccounts"]]});
      setDeleteTarget(null);
      setSnack({open: true, message: "토큰이 삭제되었습니다"});
    },
  });

  const handleSave = useCallback(() => {
    if (!tokenInput.trim() || !tokenDialog.accountId) return;
    saveMutation.mutate({accountId: tokenDialog.accountId, token: tokenInput.trim()});
  }, [tokenInput, tokenDialog.accountId, saveMutation]);

  if (user?.role !== "admin" || !isSuperAdmin(user?.email)) {
    return (
      <Box sx={{p: 4, textAlign: "center"}}>
        <Typography sx={{fontSize: "1rem", fontWeight: 600, mb: 1}}>접근 권한이 없습니다</Typography>
        <Typography sx={{fontSize: "0.8125rem", color: "text.secondary"}}>
          API 토큰 관리는 관리자 권한이 필요합니다.
        </Typography>
      </Box>
    );
  }

  const accounts = accountsQuery.data ?? [];

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2, maxWidth: 900}}>
      <Typography variant="h5" sx={{fontWeight: 700}}>
        Meta API 토큰 관리
      </Typography>
      <Typography sx={{fontSize: "0.8125rem", color: "text.secondary", lineHeight: 1.6}}>
        각 광고 계정별로 Meta Access Token을 설정합니다. 토큰은 AES-GCM으로 암호화되어 저장되며, 화면에 표시되지 않습니다.
      </Typography>

      {accountsQuery.isLoading ? (
        <Box sx={{display: "flex", justifyContent: "center", py: 4}}>
          <CircularProgress size={24} />
        </Box>
      ) : (
        <Card>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>광고 계정</TableCell>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>Account ID</TableCell>
                  <TableCell align="center" sx={{fontSize: "0.75rem", fontWeight: 700}}>상태</TableCell>
                  <TableCell align="center" sx={{fontSize: "0.75rem", fontWeight: 700}}>토큰</TableCell>
                  <TableCell align="center" sx={{fontSize: "0.75rem", fontWeight: 700}}>액션</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((acc) => (
                  <TableRow key={acc.accountId} hover>
                    <TableCell sx={{fontSize: "0.75rem", fontWeight: 600}}>{acc.name}</TableCell>
                    <TableCell sx={{fontSize: "0.6875rem", color: "text.secondary", fontFamily: "monospace"}}>
                      {acc.accountId}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={acc.isActive ? "활성" : "비활성"}
                        size="small"
                        color={acc.isActive ? "success" : "default"}
                        variant="outlined"
                        sx={{fontSize: "0.625rem", height: 22}}
                      />
                    </TableCell>
                    <TableCell align="center">
                      {acc.hasToken ? (
                        <Chip
                          icon={<CheckCircleIcon sx={{fontSize: 14}} />}
                          label="설정됨"
                          size="small"
                          color="success"
                          sx={{fontSize: "0.625rem", height: 22}}
                        />
                      ) : (
                        <Chip
                          label="미설정"
                          size="small"
                          color="warning"
                          variant="outlined"
                          sx={{fontSize: "0.625rem", height: 22}}
                        />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{display: "flex", justifyContent: "center", gap: 0.5}}>
                        <Tooltip title={acc.hasToken ? "토큰 변경" : "토큰 설정"}>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => {
                              setTokenDialog({open: true, accountId: acc.accountId, accountName: acc.name});
                              setTokenInput("");
                            }}
                          >
                            <VpnKeyIcon sx={{fontSize: 16}} />
                          </IconButton>
                        </Tooltip>
                        {acc.hasToken && (
                          <Tooltip title="토큰 삭제">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget({accountId: acc.accountId, name: acc.name})}
                            >
                              <DeleteIcon sx={{fontSize: 16}} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <Box sx={{p: 2, bgcolor: "action.hover", borderRadius: 1}}>
        <Typography sx={{fontSize: "0.75rem", fontWeight: 600, mb: 0.5}}>참고사항</Typography>
        <Typography sx={{fontSize: "0.6875rem", color: "text.secondary", lineHeight: 1.8}}>
          - Meta Access Token은 Meta Business Suite에서 발급받을 수 있습니다.
          <br />
          - 토큰은 암호화되어 저장되며, 한번 저장하면 다시 확인할 수 없습니다.
          <br />
          - 토큰을 변경하려면 새 토큰을 입력하면 기존 토큰을 덮어씁니다.
          <br />
          - 토큰이 없는 계정은 데이터 수집이 불가합니다.
        </Typography>
      </Box>

      {/* Token Input Dialog */}
      <Dialog
        open={tokenDialog.open}
        onClose={() => setTokenDialog({open: false, accountId: "", accountName: ""})}
        maxWidth="sm"
        fullWidth
        PaperProps={{sx: {borderRadius: 2}}}
      >
        <DialogTitle sx={{fontSize: "0.9375rem", fontWeight: 700}}>
          Meta Access Token 설정
        </DialogTitle>
        <DialogContent sx={{pt: "8px !important"}}>
          <Typography sx={{fontSize: "0.8125rem", mb: 2}}>
            <strong>{tokenDialog.accountName}</strong> 계정의 토큰을 설정합니다.
          </Typography>
          <TextField
            label="Meta Access Token"
            size="small"
            fullWidth
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="EAAxxxxxxx..."
            type="password"
            autoComplete="off"
            InputProps={{sx: {fontSize: "0.8125rem", fontFamily: "monospace"}}}
            InputLabelProps={{sx: {fontSize: "0.8125rem"}}}
            helperText="토큰은 암호화되어 저장됩니다. 한번 저장 후 다시 확인할 수 없습니다."
            FormHelperTextProps={{sx: {fontSize: "0.6875rem"}}}
          />
        </DialogContent>
        <DialogActions sx={{px: 3, pb: 2}}>
          <Button
            onClick={() => setTokenDialog({open: false, accountId: "", accountName: ""})}
            sx={{fontSize: "0.8125rem"}}
          >
            취소
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saveMutation.isPending || !tokenInput.trim()}
            sx={{fontSize: "0.8125rem"}}
          >
            {saveMutation.isPending ? <CircularProgress size={16} /> : "저장"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{fontSize: "0.9375rem"}}>토큰 삭제</DialogTitle>
        <DialogContent>
          <Typography sx={{fontSize: "0.875rem"}}>
            <strong>{deleteTarget?.name}</strong> 계정의 토큰을 삭제하시겠습니까?
          </Typography>
          <Typography sx={{fontSize: "0.75rem", color: "error.main", mt: 1}}>
            토큰 삭제 후 해당 계정의 데이터 수집이 중단됩니다.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} sx={{fontSize: "0.8125rem"}}>취소</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => deleteTarget && deleteMutation.mutate({accountId: deleteTarget.accountId})}
            disabled={deleteMutation.isPending}
            sx={{fontSize: "0.8125rem"}}
          >
            삭제
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({open: false, message: ""})}
        message={snack.message}
        anchorOrigin={{vertical: "bottom", horizontal: "center"}}
      />
    </Box>
  );
}
